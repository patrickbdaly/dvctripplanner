import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { button, pageTitle, quietButton } from '../lib/style';

interface PrintPageProps {
  title: string;
  back: string;
  children: ReactNode;
}

export function PrintPage({ title, back, children }: PrintPageProps) {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <h1 className={`${pageTitle} mr-auto`}>{title}</h1>
        <Link to={back} className={`${quietButton} print:hidden`}>
          Back
        </Link>
        <button type="button" className={`${button} print:hidden`} onClick={() => window.print()}>
          Print this page
        </button>
      </div>
      {children}
    </>
  );
}
