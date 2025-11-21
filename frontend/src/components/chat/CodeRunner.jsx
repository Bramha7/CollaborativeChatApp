import { useMemo } from 'react';

export default function CodeRunner({ snippet }) {
  const srcDoc = useMemo(() => {
    if (!snippet) return '';

    const language = snippet.codeLanguage?.toLowerCase();
    const bodyContent = language === 'html' ? snippet.content : '';
    const styleBlock = language === 'css' ? `<style>${snippet.content}</style>` : '';
    const scriptBlock = language === 'javascript' || !language
      ? `try {\n${snippet.content}\n} catch (error) {\n  const pre = document.createElement('pre');\n  pre.innerText = 'Error: ' + error.message;\n  pre.style.color = '#ef4444';\n  document.body.appendChild(pre);\n}`
      : '';

    // We sandbox the execution using an iframe so the user code cannot escape to the main app.
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Sandbox</title>
<style>body{background:#0f172a;color:#e2e8f0;font-family:Inter;padding:1rem;}</style>
${styleBlock}
</head>
<body>
${bodyContent}
<script type="text/javascript">\n${scriptBlock}\n</script>
</body>
</html>`;
  }, [snippet]);

  if (!snippet) return null;

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800">
      <iframe
        title="Code sandbox"
        srcDoc={srcDoc}
        sandbox="allow-scripts"
        className="h-64 w-full bg-slate-950"
      />
    </div>
  );
}
