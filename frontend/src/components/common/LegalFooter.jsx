import Brand from './Brand.jsx'

export function TermsSection() {
  return (
    <section className="legal-terms" id="terms" aria-labelledby="terms-title">
      <div className="legal-heading">
        <span className="eyebrow">বাংলাদেশে দায়িত্বশীল পোষ্য সংযোগ</span>
        <h2 id="terms-title">শর্তাবলি ও প্রাণী-পাখি সংক্রান্ত নীতিমালা</h2>
        <p>AniLover ব্যবহার করে তালিকা প্রকাশ, দত্তক গ্রহণ বা কেনাবেচার সময় বাংলাদেশের প্রচলিত আইন, প্রাণিকল্যাণ এবং বৈধ মালিকানার নিয়ম মানতে হবে।</p>
      </div>
      <div className="legal-grid">
        <article><span>01</span><div><h3>বন্য পাখি তালিকাভুক্ত নয়</h3><p>প্রকৃতি থেকে ধরা দেশীয় বন্য বা পরিযায়ী পাখি, তাদের ডিম, দেহাংশ বা ট্রফি এই প্ল্যাটফর্মে রাখা, কেনা, বিক্রি বা পরিবহন করা যাবে না।</p></div></article>
        <article><span>02</span><div><h3>বৈধ উৎসের প্রমাণ</h3><p>আইনে পারমিট বা নিবন্ধন প্রযোজ্য হলে বিক্রেতাকে তা সংরক্ষণ করতে হবে এবং যাচাইয়ের সময় দেখাতে হবে। ভুল প্রজাতি, উৎস বা স্বাস্থ্যতথ্য দেওয়া নিষিদ্ধ।</p></div></article>
        <article><span>03</span><div><h3>প্রাণীর কল্যাণ সবার আগে</h3><p>প্রয়োজনীয় খাবার, পানি, চিকিৎসা, নিরাপদ আশ্রয় ও স্বাভাবিক চলাচলের সুযোগ দিতে হবে। মারধর, লড়াইয়ে ব্যবহার, ক্ষতিকর আবদ্ধতা বা নিষ্ঠুর পরিবহন চলবে না।</p></div></article>
        <article><span>04</span><div><h3>বাণিজ্যিক প্রজনন</h3><p>বাণিজ্যিক উদ্দেশ্যে পোষা প্রাণী উৎপাদন বা খামার পরিচালনায় আইন অনুযায়ী নিবন্ধন থাকতে হবে। অনিবন্ধিত বা বাতিল নিবন্ধনের খামারের listing গ্রহণযোগ্য নয়।</p></div></article>
        <article><span>05</span><div><h3>দায়িত্বশীল হস্তান্তর</h3><p>ক্রেতা ও বিক্রেতা প্রাণীর বয়স, স্বাস্থ্য, টিকা, পরিচর্যার সক্ষমতা এবং নিরাপদ পরিবহন যাচাই করবেন। সন্দেহজনক listing AniLover সরাতে বা যাচাইয়ের জন্য স্থগিত করতে পারে।</p></div></article>
        <article><span>06</span><div><h3>ব্যবহারকারীর সম্মতি</h3><p>Listing বা order করার মাধ্যমে ব্যবহারকারী এই নীতিমালা ও প্রযোজ্য সরকারি বিধি মানতে সম্মত হন। আইন পরিবর্তিত হলে সর্বশেষ সরকারি বিধানই প্রাধান্য পাবে।</p></div></article>
      </div>
      <div className="legal-sources">
        <strong>সরকারি আইনি উৎস</strong>
        <a href="https://bdlaws.minlaw.gov.bd/act-print-1292.html" target="_blank" rel="noreferrer">প্রাণিকল্যাণ আইন, ২০১৯ ↗</a>
        <a href="https://bdlaws.minlaw.gov.bd/act-1102/part-476.html?lang=bn" target="_blank" rel="noreferrer">বন্যপ্রাণী (সংরক্ষণ ও নিরাপত্তা) আইন, ২০১২ ↗</a>
        <small>এটি সাধারণ ব্যবহারবিধির সারসংক্ষেপ, আইনি পরামর্শ নয়। নির্দিষ্ট প্রজাতি বা অনুমতির ক্ষেত্রে সংশ্লিষ্ট সরকারি কর্তৃপক্ষের নির্দেশ অনুসরণ করুন।</small>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Brand compact link={false} />
      <span>Made with care for every paw.</span>
      <a href="#terms">Terms &amp; Conditions</a>
      <div className="footer-contact"><strong>Contact</strong><a href="tel:+8801314695883">01314695883</a><a href="mailto:ridwansadib7@gmail.com">ridwansadib7@gmail.com</a></div>
      <span>© 2026 AniLover</span>
    </footer>
  )
}
