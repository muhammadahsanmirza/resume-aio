"use client";

import React, { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { CVProvider, useCVContext } from "@/lib/context";
import { BuilderLayout } from "@/components/builder/BuilderLayout";

function BuilderInner() {
  const params = useParams();
  const router = useRouter();
  const { loadCV, setCurrentCV, currentCV, isInitialized } = useCVContext();
  const id = params.id as string;

  useEffect(() => {
    if (!isInitialized) return;
    if (!id) {
      router.push("/dashboard");
      return;
    }
    loadCV(id).then((cv) => {
      if (!cv) {
        router.push("/dashboard");
        return;
      }
      setCurrentCV(cv);
    });
    return () => setCurrentCV(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isInitialized]);

  if (!currentCV) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3 text-gray-400">
          <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
          <span className="text-sm">Loading CV...</span>
        </div>
      </div>
    );
  }

  return <BuilderLayout />;
}

export default function BuilderPage() {
  return (
    <CVProvider>
      <BuilderInner />
    </CVProvider>
  );
}
