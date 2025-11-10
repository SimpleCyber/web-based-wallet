"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Diamond, Sparkles, CircleDot } from "lucide-react";

export default function WalletSelector({ mnemonic }: { mnemonic: string }) {
  const router = useRouter();

  function goTo(path: string) {
    router.push(`/wallet/${path}?mnemonic=${encodeURIComponent(mnemonic)}`);
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <h2 className="text-xl font-semibold">Start creating the wallets</h2>

      <div className="flex gap-4 items-start">
        {/* ✅ Ethereum */}
        <Button
          onClick={() => goTo("ethereum")}
          className="flex items-center gap-2"
        >
          <Diamond className="h-4 w-4" />
          Ethereum
        </Button>

        {/* ✅ Solana */}
        <Button
          onClick={() => goTo("solana")}
          className="flex items-center gap-2"
          variant="outline"
        >
          <Sparkles className="h-4 w-4" />
          Solana
        </Button>

        {/* ✅ Bitcoin */}
        <Button
          onClick={() => goTo("bitcoin")}
          className="flex items-center gap-2"
          variant="secondary"
        >
          <CircleDot className="h-4 w-4" />
          Bitcoin
        </Button>
      </div>
    </div>
  );
}
