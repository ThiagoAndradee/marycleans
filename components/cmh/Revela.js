import { useEffect, useRef, useState } from "react";

// Mostra o bloco com um fade/subida leve quando entra no ecrã (respeita reduced-motion via CSS).
export default function Revela({ as: Tag = "div", className = "", children, ...resto }) {
  const ref = useRef(null);
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setVisivel(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisivel(true); io.disconnect(); } }, { threshold: 0.18 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`cmh-revela ${visivel ? "visivel" : ""} ${className}`} {...resto}>{children}</Tag>;
}
