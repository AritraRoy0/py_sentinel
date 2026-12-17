// Structured data for search engines (schema.org JSON-LD). The data is our own, but "<" is
// escaped anyway so no value can ever close the script tag early (Next.js JSON-LD guide).

export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
