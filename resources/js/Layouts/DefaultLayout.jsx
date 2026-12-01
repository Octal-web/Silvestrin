import { Head, Link, usePage } from "@inertiajs/react";
import { useEffect, useMemo, useRef, useState } from "react";

import Lenis from "@studio-freight/lenis";

import { CookieModal } from "@/Components/CookieModal";
import { MenuItem } from "@/Components/MenuItem";
import { useLang } from "@/Hooks/useLang";

const DefaultLayout = ({ children }) => {
    const lang = useLang();
    const [isVisible, setIsVisible] = useState(true);
    const [isAtTop, setIsAtTop] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const {
        controller,
        action,
        pagina,
        dadosGerais,
        conteudo,
        notifyCookie,
        rejectCookie,
    } = usePage().props;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [trackingEnabled, setTrackingEnabled] = useState(false);
    const lenisRef = useRef(null);

    useEffect(() => {
        lenisRef.current = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: "vertical",
            smooth: true,
            smoothTouch: false,
        });

        function raf(time) {
            lenisRef.current.raf(time);
            requestAnimationFrame(raf);
        }

        requestAnimationFrame(raf);

        return () => {
            lenisRef.current.destroy();
        };
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            setIsAtTop(currentScrollY <= 20);

            if (!isMenuOpen) {
                if (currentScrollY > 200) {
                    setIsVisible(currentScrollY < lastScrollY);
                } else {
                    setIsVisible(true);
                }
            }

            setLastScrollY(currentScrollY);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, [lastScrollY, isMenuOpen]);

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const acceptCookies = () => {
        setTrackingEnabled(true);
    };

    // useEffect(() => {
    //     const timer = setTimeout(() => {
    //         if (notifyCookie || trackingEnabled) {
    //             const script = document.createElement('script');
    //             script.innerHTML = '
    //                 (function(w,d,s,l,i){
    //                     w[l]=w[l]||[];
    //                     w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});
    //                     var f=d.getElementsByTagName(s)[0],
    //                         j=d.createElement(s),
    //                         dl=l!='dataLayer'?'&l='+l:'';
    //                     j.async=true;
    //                     j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
    //                     f.parentNode.insertBefore(j,f);
    //                 })(window,document,'script','dataLayer','GTM-NPCZ3MTX');
    //             ';
    //             document.head.appendChild(script);

    //             const noscript = document.createElement('noscript');
    //             noscript.innerHTML = '
    //                 <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NPCZ3MTX" height="0" width="0" style="display:none;visibility:hidden"></iframe>
    //             ';
    //             document.body.appendChild(noscript);
    //         }
    //     }, 100);
    // }, [notifyCookie, trackingEnabled]);

    const menuItems = [
        {
            name: lang("sobre"),
            route: "Institucional.index",
            controller: "Institucional",
            external: false,
            submenu: "Sobre",
        },
        {
            name: lang("produtos"),
            route: "Produtos.index",
            controller: "Produtos",
            external: false,
            submenu: "Produtos",
        },
        {
            name: lang("cultivo"),
            route: "Cultivo.index",
            controller: "Cultivo",
            external: false,
        },
        { name: "Euro Company", route: "https://google.com", external: true },
        {
            name: lang("transportadora"),
            route: "Transportadora.index",
            controller: "Transportadora",
            external: false,
        },
        {
            name: lang("contato"),
            route: "Contato.index",
            controller: "Contato",
            external: false,
        },
    ];

    const localBusinessSchema = useMemo(
        () => ({
            "@context": "https://schema.org",
            "@type": "GroceryStore",

            name: "Silvestrin",
            description: pagina.descricao,
            url: window.location.origin,
            image: pagina.imagem?.endereco,
            logo: `${window.location.origin}/site/img/logo.png`,

            telephone: dadosGerais.telefone,
            email: dadosGerais.emails
                ?.split("\n")
                .map((line) => line.split(":").slice(1).join(":").trim())
                .filter(Boolean),

            address: {
                "@type": "PostalAddress",
                streetAddress: dadosGerais.endereco?.replace(/\n/g, ", "),
                addressLocality: dadosGerais.cidade?.replace(/\n/g, ", "),
                addressRegion: "RS",
                postalCode: dadosGerais.cep,
                addressCountry: "BR",
            },

            sameAs: [
                dadosGerais.instagram,
                dadosGerais.linkedin,
                dadosGerais.facebook,
            ].filter(Boolean),

            openingHoursSpecification: [
                {
                    "@type": "OpeningHoursSpecification",
                    dayOfWeek: [
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                    ],
                    opens: "08:00",
                    closes: "17:30",
                },
            ],
        }),
        [pagina.descricao, pagina.imagem?.endereco, dadosGerais],
    );

    const emails = dadosGerais.emails.split("\n").map((line) => {
        const [label, value] = line.split(":").map((s) => s.trim());
        return { label, value };
    });

    const canonicalUrl =
        window.location.origin.replace("://www.", "://") +
        window.location.pathname;

    return (
        <>
            <Head>
                <title>{pagina.titulo}</title>
                <meta name="description" content={pagina.descricao} />

                <meta name="twitter:card" content="summary" />

                <link
                    head-key="canonical"
                    rel="canonical"
                    href={canonicalUrl}
                />
                <meta property="og:type" content="website" />
                <meta
                    head-key="og-url"
                    property="og:url"
                    content={canonicalUrl}
                />
                <meta
                    property="og:title"
                    content={pagina.tituloCompartilhamento}
                />
                <meta
                    property="og:description"
                    content={pagina.descricaoCompartilhamento}
                />
                <meta property="og:image" content={pagina.imagem.endereco} />
                <meta property="og:image:type" content={pagina.imagem.tipo} />
                <meta
                    property="og:image:width"
                    content={pagina.imagem.largura}
                />
                <meta
                    property="og:image:height"
                    content={pagina.imagem.altura}
                />

                <meta name="robots" content="index, follow" />

                <link rel="icon" href={`/favicon.ico`} type="image/x-icon" />

                <script type="application/ld+json">
                    {JSON.stringify(localBusinessSchema)}
                </script>
            </Head>
            <header
                className={`header fixed top-0 left-0 right-0 bg-primary shadow-sm lg:shadow-none transition-all duration-300 ease-in-out z-20 ${isVisible ? "translate-y-0" : "-translate-y-[150%]"} ${!isAtTop && isVisible ? "shadow-md" : ""} after:absolute after:top-full after:left-0 after:right-0 after:h-1.5 after:bg-secondary`}
            >
                <div
                    className={`fixed inset-0 bg-black md:hidden duration-300 ease-out ${isMenuOpen ? "opacity-50" : "opacity-0 h-0"}`}
                    onClick={() => {
                        setIsMenuOpen(false);
                    }}
                ></div>
                <div className="container max-w-large">
                    <div className="flex items-center justify-between">
                        <div className="relative z-[1] flex items-center justify-between w-full my-6 md:my-5 2xl:my-7">
                            <h1 className="flex items-center">
                                <Link
                                    href={route("Home.index")}
                                    className="flex items-center"
                                >
                                    <img
                                        src={`/site/img/logo.png`}
                                        alt="Logo"
                                        className="block max-xl:max-w-40 max-w-[100%] -mb-16 -mt-6 lg:z-50"
                                    />
                                </Link>
                            </h1>

                            <div
                                className={`fixed lg:relative bg-secondary lg:bg-transparent left-0 top-0 py-10 z-20 lg:py-0 ${!isMenuOpen && "max-lg:-translate-y-full"} lg:left-auto lg:top-auto flex flex-col lg:flex-row lg:items-center justify-center lg:justify-end w-full min-h-screen lg:min-h-fit lg:my-0.5 2xl:my-1.5 transition-all ease-out duration-500`}
                            >
                                <nav className="relative">
                                    <ul className="flex flex-col lg:flex-row items-center lg:justify-center gap-2 2xl:gap-8 relative">
                                        {menuItems.map((item, index) => (
                                            <MenuItem
                                                key={index}
                                                item={item}
                                                controller={controller}
                                                isHeaderVisible={isVisible}
                                            />
                                        ))}

                                        <li>
                                            <Link
                                                href={route("Contato.index")}
                                                className="block px-8 py-2 gap-2 rounded-full bg-secondary text-white text-sm md:text-lg lg:text-sm xl:text-base 2xl:text-lg font-bold ring-1 ring-white transition-all hover:bg-white hover:text-tertiary hover:ring-secondary hover:shadow truncate"
                                            >
                                                {lang("trabalhe")}
                                            </Link>
                                        </li>

                                        <li className="mt-3 md:mt-0 md:ml-2">
                                            <a
                                                href="https://rastrear.silvestrin.com/rastreamento"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block px-8 py-2 gap-2 rounded-full bg-white text-secondary text-sm md:text-lg lg:text-sm xl:text-base 2xl:text-lg font-bold ring-1 ring-white transition-all hover:bg-white hover:text-tertiary hover:ring-secondary hover:shadow"
                                            >
                                                {lang("rastreamento")}
                                            </a>
                                        </li>
                                    </ul>
                                </nav>
                            </div>

                            <button
                                className="lg:hidden relative z-30"
                                onClick={toggleMenu}
                            >
                                <div className="flex items-center">
                                    <div className="relative w-7 h-[21px]">
                                        <div
                                            className={`absolute top-0 bg-white h-[3px] w-7 transition-all duration-300 ${isMenuOpen ? "rotate-45 !top-[10px]" : ""}`}
                                            style={{
                                                transitionDelay: isMenuOpen
                                                    ? "0ms, 400ms"
                                                    : "0ms",
                                                transitionProperty:
                                                    "top, transform",
                                            }}
                                        ></div>
                                        <div
                                            className={`absolute top-[9px] bg-white h-[3px] w-7 transition-all duration-300 ${isMenuOpen ? "scale-x-0 !top-[10px]" : ""}`}
                                            style={{
                                                transitionDelay: isMenuOpen
                                                    ? "0ms, 400ms"
                                                    : "0ms",
                                                transitionProperty:
                                                    "top, transform",
                                            }}
                                        ></div>
                                        <div
                                            className={`absolute bottom-0 bg-white h-[3px] w-7 transition-all duration-300 ${isMenuOpen ? "-rotate-45 bottom-[8px]" : ""}`}
                                            style={{
                                                transitionDelay: isMenuOpen
                                                    ? "0ms, 400ms"
                                                    : "0ms",
                                                transitionProperty:
                                                    "bottom, transform",
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="overflow-hidden pt-[75px] sm:pt-[109px] md:pt-[90px] 2xl:pt-[118px] min-h-screen">
                {children}
            </main>

            <footer className="relative bg-primary">
                <div className="container max-w-large">
                    <div className="flex items-center max-sm:flex-col justify-between lg:items-start sm:gap-8 pt-7 pb-7 sm:pt-0 lg:pt-8 lg:pb-12">
                        <div className="md:w-1/5">
                            <img src={`/site/img/logo.png`} alt="Logo" />
                        </div>

                        <div className="md:w-4/5">
                            <div className="flex flex-col-reverse lg:flex-row 2xl:ml-20 lg:justify-between lg:items-center pt-10 pb-4 border-b">
                                <nav>
                                    <ul className="flex flex-wrap max-sm:gap-y-4 gap-8 2xl:gap-16 mt-4 lg:mt-0 justify-center">
                                        {menuItems.map((item, index) => (
                                            <li key={index}>
                                                {item.external ? (
                                                    <a
                                                        href={item.route}
                                                        className="relative block text-white font-bold transition-opacity hover:opacity-70 text-sm xl:text-base"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        {item.name}
                                                    </a>
                                                ) : (
                                                    <Link
                                                        href={route(item.route)}
                                                        className="relative block text-white font-bold transition-opacity hover:opacity-70 text-sm xl:text-base"
                                                    >
                                                        {item.name}
                                                    </Link>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </nav>

                                <nav className="flex items-center justify-center">
                                    <p className="text-xs text-white font-light mr-4">
                                        {lang("redes")}:
                                    </p>
                                    <ul className="flex items-center gap-3">
                                        <li>
                                            <a
                                                href="https://www.facebook.com/silvestrin.frutas"
                                                className="flex items-center justify-center w-8 h-8 border border-white rounded-full transition-all hover:opacity-80"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <img
                                                    src="/site/img/facebook-icon.png"
                                                    alt="Facebook icon"
                                                    className="block"
                                                />
                                            </a>
                                        </li>

                                        <li>
                                            <a
                                                href="https://www.instagram.com/silvestrin.frutas/"
                                                className="flex items-center justify-center w-8 h-8 border border-white rounded-full transition-all hover:opacity-80"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <img
                                                    src="/site/img/instagram-icon.png"
                                                    alt="Instagram icon"
                                                    className="block"
                                                />
                                            </a>
                                        </li>

                                        <li>
                                            <a
                                                href="https://www.linkedin.com/company/empresas-silvestrin"
                                                className="flex items-center justify-center w-8 h-8 border border-white rounded-full transition-all hover:opacity-80"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <img
                                                    src="/site/img/linkedin-icon.png"
                                                    alt="Linkedin icon"
                                                    className="block"
                                                />
                                            </a>
                                        </li>
                                    </ul>
                                </nav>
                            </div>

                            <ul className="flex flex-wrap text-center justify-center lg:justify-start md:gap-5 xl:gap-30 pt-4 2xl:ml-20">
                                <li>
                                    <p className="text-white text-sm font-light leading-tight">
                                        <span className="font-bold mr-3">
                                            {lang("matriz")}:
                                        </span>
                                        {dadosGerais.endereco}
                                    </p>
                                </li>

                                {emails.slice(0, 2).map((item, index) => (
                                    <li
                                        key={index}
                                        className="text-white text-sm font-light leading-tight flex"
                                    >
                                        <div className="font-bold mr-3">
                                            {item.label}:
                                        </div>
                                        <div className="font-light">
                                            {item.value}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="bg-tertiary py-3 lg:py-6">
                    <div className="container max-w-large">
                        <div className="grid lg:grid-cols-3 gap-3 xl:gap-16 items-center">
                            <div className="flex flex-wrap justify-center gap-2">
                                <Link
                                    href={route("Politicas.index")}
                                    className="text-white text-sm font-medium transition-all opacity-70 hover:opacity-100"
                                >
                                    {lang("politica")}
                                </Link>
                            </div>

                            <span className="text-white text-xs sm:text-sm text-center opacity-70 mb-5 md:mb-0">
                                © {new Date().getFullYear()} Silvestrin |{" "}
                                {lang("direitos")}
                            </span>

                            <div className="flex justify-center lg:justify-end items-center gap-4">
                                <span className="text-white text-xs sm:text-sm opacity-70">
                                    {lang("desenvolvido")}:{" "}
                                </span>
                                <img
                                    src={`/site/img/8poroito-logo.png`}
                                    className="opacity-50"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </footer>

            {!notifyCookie || !rejectCookie ? (
                <CookieModal
                    acceptCookies={acceptCookies}
                    visible={notifyCookie ? false : true}
                />
            ) : null}
        </>
    );
};

export default DefaultLayout;
