"use client";
import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { RefreshCw, ShieldCheck, Lock, AlertCircle, Info } from "lucide-react";
import { generateMnemonic, validateMnemonic } from "bip39";
import WalletSelector from "@/components/WalletSelector";

export default function MnemonicGeneratorShadcn() {
  const [mnemonic, setMnemonic] = useState("");
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [wordCount, setWordCount] = useState("12");

  const strengthMap: Record<string, number> = {
    "12": 128,
    "15": 160,
    "18": 192,
    "21": 224,
    "24": 256,
  };

  function normalize(s: string) {
    return s.trim().replace(/\s+/g, " ");
  }

  function onGenerate() {
    setError(null);
    try {
      const m = generateMnemonic(strengthMap[wordCount] || 128);

      setMnemonic(m);
      setInput(m);
      localStorage.setItem("mnemonic", m);

      setCopied(false);
    } catch (e) {
      setError("Failed to generate mnemonic. Try again.");
    }
  }

  function onUseInput() {
    setError(null);
    const trimmed = normalize(input);
    localStorage.setItem("mnemonic", trimmed);
    if (!trimmed) return setError("Please paste or type a mnemonic first.");
    const words = trimmed.split(" ");
    if (![12, 15, 18, 21, 24].includes(words.length)) {
      return setError("Mnemonic must be 12/15/18/21/24 words.");
    }
    try {
      const ok = validateMnemonic(trimmed);
      if (!ok) return setError("Invalid mnemonic (checksum failed).");
    } catch {
      // Some builds may throw in browser; ignore and accept length‑checked input
    }
    setMnemonic(trimmed);
    setCopied(false);
  }

  return (
    <div>
      <div className="min-h-screen bg-linear-to-br from-background via-background to-muted/20 transition-colors duration-300">
        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid lg:grid-cols-[1fr_380px] gap-6">
            {/* Left Column - Main Card */}
            <Card className="border-border/50 shadow-lg">
              <CardHeader className="space-y-3 pb-6">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-2xl">
                      Secret Recovery Phrase
                    </CardTitle>
                    <CardDescription className="text-base mt-1">
                      Generate or paste a BIP-39 mnemonic. Store it offline.
                      Never share it.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Input area */}
                <div className="space-y-2">
                  <Label htmlFor="input" className="text-sm font-medium">
                    Enter your phrase (or leave empty to generate)
                  </Label>
                  <Textarea
                    id="input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="word1 word2 word3..."
                    className="min-h-[100px] resize-none font-mono text-sm"
                  />
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm">Words</Label>
                    <Select value={wordCount} onValueChange={setWordCount}>
                      <SelectTrigger className="w-[130px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[12, 15, 18, 21, 24].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {n} words
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={onGenerate} className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Generate
                  </Button>
                  <Button variant="outline" onClick={onUseInput}>
                    Use Input
                  </Button>
                </div>

                {error && (
                  <Alert
                    variant="destructive"
                    className="border-destructive/50"
                  >
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Validation Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {mnemonic && <WalletSelector mnemonic={mnemonic} />}
              </CardContent>
            </Card>

            {/* Right Column - Explanation */}
            <div className="space-y-6">
              <Card className="border-border/50 shadow-lg sticky top-24">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    <CardTitle className="text-lg">How It Works</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Your recovery phrase follows the BIP-39 standard used by
                    most crypto wallets.
                  </p>

                  <div className="space-y-3">
                    {[
                      {
                        step: "1",
                        text: "Strong randomness (128–256 bits) is generated depending on the number of words",
                      },
                      {
                        step: "2",
                        text: "A checksum is created using SHA-256",
                      },
                      {
                        step: "3",
                        text: "The entropy + checksum bits are combined and split into 11-bit groups",
                      },
                      {
                        step: "4",
                        text: "Each group maps to one word in the fixed 2048-word BIP-39 list",
                      },
                      {
                        step: "5",
                        text: "The final word validates the integrity of the entire phrase",
                      },
                    ].map((item, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold shrink-0">
                          {item.step}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed pt-0.5">
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>

                  <Separator className="my-4" />

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold">Security Tips</h4>
                    <div className="space-y-2">
                      {[
                        "Never share your recovery phrase with anyone",
                        "Store it offline in a secure location",
                        "Consider using metal backup solutions",
                        "Never take screenshots or digital photos",
                      ].map((tip, i) => (
                        <div key={i} className="flex gap-2 items-start">
                          <ShieldCheck className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                          <p className="text-sm text-muted-foreground">{tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      <style jsx global>{`
        .dark {
          color-scheme: dark;
        }
      `}</style>
    </div>
  );
}
