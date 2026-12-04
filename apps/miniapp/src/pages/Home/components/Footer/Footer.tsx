import "./Footer.css";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="on-footer" dir="rtl">
      <div className="on-footer__inner">
        <div className="on-footer__brand">
          <div className="on-footer__brand-mark">
            <span>O</span>
          </div>

          <div className="on-footer__brand-info">
            <h3>ORIGINAL NET</h3>
            <span>THE DIGITAL ECOSYSTEM</span>
          </div>
        </div>

        <p className="on-footer__description">
          اکوسیستم خدمات دیجیتال و ابزارهای هوشمند تلگرام
        </p>

        <div className="on-footer__divider" />

        <div className="on-footer__identity">
          <span>BUILT FOR THE NEXT GENERATION</span>

          <div className="on-footer__signature">
            <span className="on-footer__signature-dot" />
            <span>ORIGINAL NET ECOSYSTEM</span>
          </div>
        </div>

        <div className="on-footer__bottom">
          <span>© {currentYear} ORIGINAL NET</span>

          <span>ALL RIGHTS RESERVED</span>
        </div>
      </div>
    </footer>
  );
}
