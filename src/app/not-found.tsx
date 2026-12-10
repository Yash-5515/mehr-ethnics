import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-5 text-center">
      <p className="eyebrow text-gold">404</p>
      <h1 className="mt-3 font-serif text-[42px] leading-none">This thread leads nowhere.</h1>
      <p className="mt-4 text-[13px] leading-relaxed text-muted">
        The page you asked for is not here. Our sarees and home textiles are still where
        you left them.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Return home</Link>
        <Link href="/sarees" className="btn btn-dark-outline">Browse sarees</Link>
      </div>
    </div>
  );
}
