import ReactMarkdown from 'react-markdown';

export default function PostMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown components={{
      img: ({ src, alt, title }) => <img src={src} alt={alt ?? ''} title={title} loading="lazy" />,
    }}>
      {content}
    </ReactMarkdown>
  );
}
