import type { ReactNode } from 'react';

/** A stylized phone: dark bezel, notch, and a screen that scales its contents with its width. */
export function PhoneFrame({ children, overlay }: { children: ReactNode; overlay?: ReactNode }) {
  return (
    <div className="phone">
      <div className="phone-screen">
        <div className="phone-status"><span>9:41</span><span className="phone-notch" /><span className="phone-signal" /></div>
        {children}
      </div>
      {overlay}
    </div>
  );
}
