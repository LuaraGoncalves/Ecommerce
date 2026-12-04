const Footer = () => (
  <footer className="mt-16 border-t border-[#dfd5c2] bg-[#efe6d6]">
    <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 text-sm text-[#766a58] sm:flex-row sm:items-center sm:justify-between">
      <p className="font-serif text-lg text-[#31573f]">Cera & Tela</p>
      <p>Velas, aromatizadores e presentes feitos em pequenos lotes.</p>
      <p>© {new Date().getFullYear()} Cera & Tela</p>
    </div>
  </footer>
);

export default Footer;
