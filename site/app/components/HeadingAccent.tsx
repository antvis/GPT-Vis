export function HeadingAccent({ text }: { text: string }) {
  const [lead, word, tail] = text.split(/\[|\]/);

  return (
    <span className="site-heading-accent">
      {word && tail !== undefined ? (
        <>
          {lead}
          <span className="site-heading-mark">{word}</span>
          {tail}
        </>
      ) : (
        text
      )}
    </span>
  );
}
