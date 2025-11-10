"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Copy, Download, Plus, ShieldCheck, Info } from "lucide-react";
import { toast } from "sonner";
import * as bip39 from "bip39";
import * as bitcoin from "bitcoinjs-lib";
import * as bip32 from "bip32";
import * as ecc from "tiny-secp256k1";

// ✅ Bitcoin derivation path: m/44'/0'/index'/0/0

interface BitcoinWallet {
  index: number;
  address: string | undefined; // p2pkh might return undefined if invalid
  publicKey: string;
  privateKey: string;
  path: string;
}

export default function BitcoinWalletPage() {
  const [mnemonic, setMnemonic] = useState<string>("");
  const [wallets, setWallets] = useState<BitcoinWallet[]>([]);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedMnemonic = localStorage.getItem("mnemonic");
      if (savedMnemonic) {
        setMnemonic(savedMnemonic);
        setWallets([]);
        generateWallet(0, savedMnemonic);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  function generateWallet(index: number, phrase?: string) {
    const mnemonicPhrase = phrase || mnemonic;

    if (!mnemonicPhrase) {
      toast.error("No mnemonic found");
      return;
    }

    try {
      const seed = bip39.mnemonicToSeedSync(mnemonicPhrase);
      const bip32Factory = bip32.BIP32Factory(ecc);
      const root = bip32Factory.fromSeed(seed);

      const path = `m/44'/0'/${index}'/0/0`;
      const child = root.derivePath(path);

      const { address } = bitcoin.payments.p2pkh({
        pubkey: child.publicKey,
      });

      const newWallet = {
        index,
        address,
        publicKey: Buffer.from(child.publicKey).toString("hex"),
        privateKey: Buffer.from(child.privateKey!).toString("hex"),
        path,
      };

      setWallets((prev) => {
        if (prev.some((w) => w.index === index)) return prev;
        return [...prev, newWallet];
      });
    } catch (err) {
      console.error(err);
      toast.error("Error generating Bitcoin wallet");
    }
  }

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(mnemonic);
      setCopied(true);
      toast.success("Mnemonic copied!");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Failed to copy");
    }
  }

  function onDownload() {
    try {
      const blob = new Blob([mnemonic], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "mnemonic.txt";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download mnemonic");
    }
  }

  if (loading) return <p className="p-6">Loading wallets...</p>;

  if (!mnemonic)
    return (
      <p className="p-6 text-red-500 font-medium">
        No mnemonic found. Please generate one first.
      </p>
    );

  return (
    <div className="max-w-7xl mx-auto py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
      {/* ✅ LEFT COLUMN — Mnemonic + Wallets */}
      <div className="lg:col-span-2 space-y-10">
        {/* ✅ Mnemonic Section */}
        <Card>
          <CardHeader>
            <CardTitle>Recovery Phrase</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4 pt-2">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="h-4 w-4" />
                <span>Write these down and keep them offline</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onCopy}
                  className="gap-2"
                >
                  <Copy className="h-4 w-4" />
                  {copied ? "Copied!" : "Copy"}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={onDownload}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {mnemonic.split(" ").map((word, i) => (
                  <div
                    key={i}
                    className="rounded-md border border-border/40 bg-background px-3 py-2.5 text-sm font-mono"
                  >
                    <span className="text-muted-foreground mr-2 text-xs">
                      {i + 1}.
                    </span>
                    <span className="font-medium">{word}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ✅ Bitcoin Wallet Output */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Bitcoin Wallets</CardTitle>

              <Button
                className="gap-2"
                onClick={() => generateWallet(wallets.length)}
              >
                <Plus className="h-4 w-4" />
                Add Wallet
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {wallets.map((w) => (
              <div
                key={w.index}
                className="rounded-md border border-border/50 p-4 bg-muted/10 space-y-3"
              >
                <p className="text-sm font-medium">
                  Account #{w.index} — Path: {w.path}
                </p>

                <div>
                  <strong>Address:</strong>
                  <p className="font-mono break-all">{w.address}</p>
                </div>

                <div>
                  <strong>Public Key (hex):</strong>
                  <p className="font-mono break-all">{w.publicKey}</p>
                </div>

                <div>
                  <strong>Private Key (hex):</strong>
                  <p className="font-mono text-red-500 break-all">
                    {w.privateKey}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ✅ RIGHT COLUMN — How It Works (Instruction Panel) */}
      <div className="space-y-6">
        <Card className="border-border/50 shadow-lg sticky top-24">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              <CardTitle className="text-lg">
                How Bitcoin Keys Are Generated
              </CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Bitcoin wallets follow BIP-39 (mnemonic), BIP-32 (HD wallets), and
              BIP-44 (derivation path) using the secp256k1 elliptic curve.
            </p>

            {/* ✅ Steps */}
            <div className="space-y-3">
              {[
                {
                  step: 1,
                  text: "Your recovery phrase (BIP-39) is converted into a seed using PBKDF2-HMAC-SHA512.",
                },
                {
                  step: 2,
                  text: "The seed is used to derive a master key using BIP-32.",
                },
                {
                  step: 3,
                  text: "Bitcoin HD path is: m / 44' / 0' / account' / 0 / index.",
                },
                {
                  step: 4,
                  text: "Each derived child key creates a secp256k1 public/private keypair.",
                },
                {
                  step: 5,
                  text: "Bitcoin P2PKH address = Base58Check( hash160(publicKey) ).",
                },
              ].map((item, i) => (
                <div key={i} className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold flex-shrink-0">
                    {item.step}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed pt-0.5">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>

            <hr className="border-border/50" />

            {/* ✅ Security Tips */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold">Security Tips</h4>

              <div className="space-y-2">
                {[
                  "Never share your seed phrase or private key.",
                  "Bitcoin transactions are irreversible — losing your key means losing funds permanently.",
                  "Store your seed phrase offline (paper/metal backup).",
                  "Avoid taking screenshots of wallet data.",
                ].map((tip, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <ShieldCheck className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
