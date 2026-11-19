import "./_group.css";
import { LanguagePickerExtract } from "./_shared/LanguagePickerExtract";
import { AuthPreviewFrame, PreviewI18nProvider } from "./_shared/PreviewSupport";

export function Refined() {
  return (
    <PreviewI18nProvider>
      <AuthPreviewFrame>
        <LanguagePickerExtract variant="auth" initialOpen design="refined" />
      </AuthPreviewFrame>
    </PreviewI18nProvider>
  );
}
