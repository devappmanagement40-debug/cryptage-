import{j as e}from"./index-D1JdKRF-.js";/* empty css               */const i={intro:"Bienvenue sur la plateforme Axiom Group. Cette page présente les informations générales et les fonctionnalités accessibles depuis votre espace.",sections:"Parcourez les différentes rubriques pour découvrir les services disponibles et retrouver les informations utiles.",details:"Chaque section vous guide vers les détails liés à ses fonctionnalités. Vous pouvez revenir à l’accueil à tout moment pour poursuivre votre navigation."};function r({label:n}){return e.jsxs("div",{className:"axiom-reference__photo",role:"img","aria-label":n,children:[e.jsxs("div",{className:"axiom-reference__photo-art","aria-hidden":"true",children:[e.jsx("span",{className:"axiom-reference__sun"}),e.jsx("span",{className:"axiom-reference__horizon"}),e.jsx("span",{className:"axiom-reference__shape axiom-reference__shape--one"}),e.jsx("span",{className:"axiom-reference__shape axiom-reference__shape--two"}),e.jsx("span",{className:"axiom-reference__shape axiom-reference__shape--three"})]}),e.jsx("span",{className:"axiom-reference__photo-caption",children:n}),e.jsx("span",{className:"axiom-reference__photo-note",children:"Emplacement réservé — ajouter un visuel Axiom"})]})}function t(){return e.jsxs("main",{className:"axiom-reference",children:[e.jsxs("header",{className:"axiom-reference__bar",children:[e.jsx("span",{className:"axiom-reference__back","aria-hidden":"true",children:"‹"}),e.jsx("span",{children:"Profil de l’entreprise"}),e.jsx("span",{className:"axiom-reference__bar-mark","aria-hidden":"true"})]}),e.jsxs("article",{className:"axiom-reference__panel",children:[e.jsx("h1",{children:"Profil de l’entreprise"}),e.jsx("p",{className:"axiom-reference__lead",children:i.intro}),e.jsxs("div",{className:"axiom-reference__copy",children:[e.jsx("p",{children:i.sections}),e.jsx("p",{children:i.details}),e.jsx("p",{children:i.intro})]}),e.jsx("hr",{}),e.jsxs("section",{className:"axiom-reference__section",children:[e.jsx("h2",{className:"axiom-reference__section-title axiom-reference__section-title--cyan",children:"Informations générales"}),e.jsx("p",{children:i.sections}),e.jsx("p",{children:i.details})]}),e.jsxs("section",{className:"axiom-reference__section",children:[e.jsx("h2",{className:"axiom-reference__section-title axiom-reference__section-title--lime",children:"Services disponibles"}),e.jsx("p",{children:i.intro}),e.jsx("p",{children:i.sections})]}),e.jsxs("section",{className:"axiom-reference__section",children:[e.jsx("h2",{className:"axiom-reference__section-title axiom-reference__section-title--aqua",children:"Rubriques de la plateforme"}),e.jsx("p",{children:i.details})]}),e.jsx("hr",{}),e.jsxs("section",{className:"axiom-reference__gallery",children:[e.jsx("h2",{children:"Visuels de présentation"}),e.jsx("p",{className:"axiom-reference__gallery-intro",children:"Les emplacements ci-dessous sont prêts à recevoir les photos officielles d’Axiom Group."}),e.jsx(r,{label:"Visuel 01"}),e.jsx(r,{label:"Visuel 02"}),e.jsx(r,{label:"Visuel 03"})]}),e.jsx("hr",{}),e.jsxs("section",{className:"axiom-reference__section axiom-reference__closing",children:[e.jsx("h2",{className:"axiom-reference__section-title axiom-reference__section-title--lime",children:"Pour continuer"}),e.jsx("p",{children:i.details}),e.jsx("p",{children:i.sections})]})]}),e.jsx("style",{children:`
        .axiom-reference, .axiom-reference * { box-sizing: border-box; }
        .axiom-reference {
          --navy: #0d1020;
          --panel: #24283b;
          --cyan: #13a8d4;
          --lime: #a8cf3f;
          --ink: #f3f6f5;
          min-height: 100dvh;
          padding-bottom: 28px;
          color: var(--ink);
          background: var(--navy);
          font-family: "Roboto", sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .axiom-reference__bar {
          position: sticky;
          top: 0;
          z-index: 2;
          display: flex;
          height: 50px;
          align-items: center;
          justify-content: space-between;
          padding: 0 19px;
          color: #08283d;
          background: var(--lime);
          font-size: 16px;
          font-weight: 500;
          box-shadow: none;
        }
        .axiom-reference__back { font-size: 30px; font-weight: 300; line-height: 1; }
        .axiom-reference__bar-mark {
          width: 18px; height: 18px; border: 2px solid rgba(255,255,255,.72);
          border-radius: 50%; opacity: .85;
        }
        .axiom-reference__panel {
          width: min(100% - 34px, 620px);
          margin: 18px auto 0;
          padding: 20px 17px 25px;
          border: 1px solid rgba(19,168,212,.53);
          border-radius: 12px;
          background: var(--panel);
          box-shadow: 0 18px 42px rgba(0,0,0,.2);
        }
        .axiom-reference__identity {
          display: flex; align-items: center; gap: 10px; margin-bottom: 15px;
        }
        .axiom-reference__logo {
          width: 77px; height: 34px; object-fit: contain; object-position: left center;
        }
        .axiom-reference__eyebrow {
          color: var(--cyan); font-size: 10px; font-weight: 800; letter-spacing: .16em;
        }
        .axiom-reference h1 {
          margin: 0 0 22px; color: #f5f7fa; font-size: 19px;
          font-weight: 750; line-height: 1.3;
        }
        .axiom-reference p {
          margin: 0 0 20px; color: rgba(247,249,250,.94);
          font-size: 15px; line-height: 1.6;
        }
        .axiom-reference__lead {
          color: var(--cyan) !important; font-weight: 750;
        }
        .axiom-reference__copy { display: grid; gap: 2px; }
        .axiom-reference hr {
          height: 1px; margin: 27px 0 24px; border: 0;
          background: rgba(226,237,242,.5);
        }
        .axiom-reference__section { margin: 0 0 23px; }
        .axiom-reference__section-title {
          margin: 0 0 6px; font-size: 14px; font-weight: 800; line-height: 1.45;
        }
        .axiom-reference__section-title--cyan { color: #45d2dc; }
        .axiom-reference__section-title--lime { color: #b8dc4c; }
        .axiom-reference__section-title--aqua { color: #65d3b6; }
        .axiom-reference__section p { margin-bottom: 14px; }
        .axiom-reference__gallery h2 {
          margin: 0 0 7px; color: #62d7c3; text-align: center;
          font-size: 15px; font-weight: 800; line-height: 1.5;
        }
        .axiom-reference__gallery-intro {
          margin: 0 0 11px !important; color: rgba(239,246,247,.78) !important;
          text-align: center; font-size: 12px !important; line-height: 1.55 !important;
        }
        .axiom-reference__photo {
          position: relative; overflow: hidden; display: flex; aspect-ratio: 1.46;
          flex-direction: column; align-items: center; justify-content: center;
          margin: 0 auto 12px; border: 1px solid rgba(19,168,212,.46);
          background: #19253a;
        }
        .axiom-reference__photo-art {
          position: absolute; inset: 0;
          background: linear-gradient(155deg, #243b4c 0%, #1c3947 46%, #172537 100%);
        }
        .axiom-reference__sun {
          position: absolute; top: 18%; right: 18%; width: 43px; height: 43px;
          border-radius: 50%; background: rgba(180,216,59,.32);
        }
        .axiom-reference__horizon {
          position: absolute; right: 0; bottom: 0; left: 0; height: 43%;
          background: linear-gradient(170deg, transparent 0 15%, rgba(49,201,216,.13) 16% 34%, #172336 35%);
        }
        .axiom-reference__shape {
          position: absolute; bottom: 19%; width: 14%; height: 34%;
          border: 1px solid rgba(156,212,217,.42); background: rgba(14,28,43,.5);
        }
        .axiom-reference__shape--one { left: 15%; }
        .axiom-reference__shape--two { left: 37%; height: 44%; }
        .axiom-reference__shape--three { right: 15%; height: 28%; }
        .axiom-reference__photo-caption, .axiom-reference__photo-note {
          position: relative; z-index: 1; text-align: center;
        }
        .axiom-reference__photo-caption {
          color: #f5fbfc; font-size: 12px; font-weight: 800; letter-spacing: .08em;
        }
        .axiom-reference__photo-note {
          max-width: 190px; margin-top: 6px; color: rgba(231,243,245,.77);
          font-size: 10px; line-height: 1.45;
        }
        .axiom-reference__closing { margin-bottom: 24px; }
        .axiom-reference__home {
          display: flex; min-height: 43px; align-items: center; justify-content: center;
          gap: 7px; border: 1px solid var(--lime); border-radius: 7px;
          color: #152239; background: var(--lime); text-decoration: none;
          font-size: 13px; font-weight: 800;
        }
        .axiom-reference__home span { font-size: 22px; font-weight: 400; line-height: 1; }
        @media (min-width: 700px) {
          .axiom-reference { padding: 25px 24px 50px; }
          .axiom-reference__bar { margin: -25px -24px 0; padding: 0 max(24px, calc((100% - 620px)/2)); }
          .axiom-reference__panel { margin-top: 24px; padding: 28px 34px 32px; }
          .axiom-reference p { font-size: 15px; }
        }
      `})]})}export{t as ReferenceLayout};
