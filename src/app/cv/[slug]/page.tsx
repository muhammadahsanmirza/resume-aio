import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPublicCV } from "@/lib/supabase/queries";
import { CVPreview } from "@/components/preview/CVPreview";
import { FileText, Download } from "lucide-react";

interface Props {
  params: { slug: string };
}

export default async function PublicCVPage({ params }: Props) {
  const supabase = await createClient();
  const result = await getPublicCV(supabase, params.slug);

  if (!result) notFound();

  const { cv, share } = result;
  const displayName = cv.personalInfo.fullName || cv.name;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <FileText size={16} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-gray-700">CV Creator</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{displayName}&apos;s CV</span>
          {share.allowPdfDownload && (
            <a
              href={`/api/pdf/${params.slug}`}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
            >
              <Download size={14} />
              Download PDF
            </a>
          )}
        </div>
      </div>

      {/* CV Preview — server-rendered at full width then scaled via CSS */}
      <div className="py-8 px-4 flex justify-center">
        <div
          className="bg-white shadow-2xl"
          style={{ width: "794px", maxWidth: "100%" }}
        >
          <CVPreview cv={cv} />
        </div>
      </div>
    </div>
  );
}
