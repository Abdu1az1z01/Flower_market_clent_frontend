/* =========================================================
   Sign in, registration and password recovery.
   - Customer & Seller: sign in, register (seller in 3 steps),
     forgot / reset password. Guests can browse without an account.
   - Admin: sign in + 2FA. No public sign-up: the Super Admin
     creates admin accounts inside the panel (SAD 2.1, 7).
   Each email belongs to exactly one account with one role.
   ========================================================= */
(() => {
  const { esc, icon, art, toast } = App.ui;
  const S = App.store;
  const AREA = (App.config && App.config.area) || "client";

  const DEMO = {
    customer: { email: "anna@example.com", password: "Flowers123", label: "Customer", who: "Anna Petrova" },
    florist: { email: "irina@bloom.example", password: "Flowers123", label: "Seller", who: "Irina Sokolova · Bloom Studio" },
    superadmin: { email: "admin@flowershop.example", password: "Admin12345", label: "Super Admin", who: "Alexei Volkov" },
  };

  const nextHash = () => { const q = new URLSearchParams(location.hash.split("?")[1] || ""); const n = q.get("next"); return n && n.startsWith("/") && !n.startsWith("/login") ? "#" + n : null; };

  const layout = (title, body, { kind = "peony", admin = false } = {}) => `
    <div class="login ${admin ? "admin" : ""}" data-title="${esc(title)} · Flower Shop">
      <div class="side-art">${art(kind)}
        <div class="side-copy">${admin
          ? `<span class="badge dark">Admin panel</span><div class="display" style="font-size:40px">Keep the marketplace safe.</div>`
          : `<span class="badge dark">Same-day · local shops</span><div class="display" style="font-size:40px">Flowers from every shop near you, in one order.</div>`}</div>
      </div>
      <main class="form">
        <a class="logo" href="${admin ? "#/admin/login" : "#/"}"><i></i>flower.shop${admin ? ' <span class="badge dark">admin</span>' : ""}</a>
        ${body}
      </main>
    </div>`;

  const pwField = (name, label, auto = "current-password", hint = "") => `
    <label class="field"><span>${label}</span>
      <div class="pw"><input class="input" type="password" name="${name}" id="${name}" autocomplete="${auto}" required>
      <button type="button" class="pw-eye" data-act="togglePw" data-for="${name}" aria-label="Show password">${icon("eye", "sm")}</button></div>
      ${hint ? `<small class="muted" style="font-weight:600">${hint}</small>` : ""}</label>`;
  App.actions.togglePw = ({ for: f }) => { const el = document.getElementById(f); el.type = el.type === "password" ? "text" : "password"; };

  const demoBox = (roles) => `
    <div class="card flat col demo-box" style="gap:8px;background:#fff">
      <div class="caps">Demo accounts · one per role</div>
      ${roles.map((r) => `<div class="row"><span class="badge ${r === "customer" ? "pink" : r === "florist" ? "lime" : "dark"}">${DEMO[r].label}</span>
        <span class="grow small"><b>${DEMO[r].email}</b> · ${DEMO[r].password}${r === "superadmin" ? ` · 2FA ${S.DEMO_2FA}` : ""}</span>
        <button type="button" class="btn sm outline" data-act="fillDemo" data-r="${r}">Use</button></div>`).join("")}
    </div>`;
  App.actions.fillDemo = ({ r }) => {
    const f = document.querySelector("form[data-form=signin], form[data-form=adminSignin]");
    f.email.value = DEMO[r].email; f.password.value = DEMO[r].password; f.querySelector("button.btn.block").focus();
  };

  // =========================================================
  // Customer & Seller
  // =========================================================
  if (AREA !== "admin") {
    App.route("/login", null, () => {
      if (S.me()) { location.replace(App.homeFor(S.me())); return ""; }
      return layout("Sign in", `
        <div><h1 class="display" style="font-size:clamp(30px,4vw,42px)">Welcome back</h1>
        <p class="muted" style="margin:8px 0 0">Sign in as a customer or a seller. Your account opens the right app.</p></div>
        <form data-form="signin" class="col" style="gap:14px">
          <label class="field"><span>Email</span><input class="input" type="email" name="email" autocomplete="email" required></label>
          ${pwField("password", "Password")}
          <div class="row between"><label class="row small bold"><input type="checkbox" name="remember" checked style="accent-color:var(--bloom);width:18px;height:18px">Keep me signed in</label><a class="link small" href="#/forgot">Forgot password?</a></div>
          <button class="btn block">Sign in</button>
        </form>
        <div class="row small" style="justify-content:center;gap:6px"><span class="muted bold">New here?</span><a class="link" href="${location.hash.includes("next=") ? "#/register/customer?" + location.hash.split("?")[1] : "#/register"}">Create an account</a></div>
        <a class="btn outline block" href="#/">Continue as guest</a>
        ${AREA === "mobile" ? `<a class="link small" href="#/admin/login" style="text-align:center">Admin? Sign in to the admin panel</a>` : ""}
        ${demoBox(["customer", "florist"])}`);
    });
    App.forms.signin = async ({ email, password }) => {
      const next = nextHash(); // read before sign-in re-renders the page
      const r = await S.login(email, password, AREA);
      if (r.needs2FA) return App.go("#/admin/2fa");
      toast(`Signed in as ${r.user.name}`);
      App.go((r.user.role === "customer" && next) || App.homeFor(r.user));
    };

    // ---- choose account type ----
    App.route("/register", null, () => layout("Create account", `
      <div><h1 class="display" style="font-size:clamp(30px,4vw,42px)">Create your account</h1>
      <p class="muted" style="margin:8px 0 0">One email, one account. Pick what you want to do.</p></div>
      <a class="option role-pick" href="#/register/customer">
        <span class="burst" style="background:var(--bloom-soft)">${icon("bag")}</span>
        <span class="grow"><b class="h3">I want to buy flowers</b><br><span class="small muted">Order from several shops in one cart, track delivery, request custom bouquets.</span></span>${icon("next", "sm")}</a>
      <a class="option role-pick" href="#/register/seller">
        <span class="burst" style="background:var(--lime)">${icon("store")}</span>
        <span class="grow"><b class="h3">I'm a florist and want to sell</b><br><span class="small muted">Open your shop today. It goes live right away; we check your documents afterwards.</span></span>${icon("next", "sm")}</a>
      <div class="row small" style="justify-content:center;gap:6px"><span class="muted bold">Already have an account?</span><a class="link" href="#/login">Sign in</a></div>`, { kind: "sun" }));

    // ---- customer ----
    App.route("/register/customer", null, () => layout("Customer sign-up", `
      <a class="row bold small" href="#/register" style="text-decoration:none">${icon("back", "sm")}Account type</a>
      <div><span class="badge pink">Customer</span><h1 class="h1" style="margin-top:10px">Create a customer account</h1></div>
      <form data-form="registerCustomer" class="col" style="gap:14px">
        <label class="field"><span>Full name</span><input class="input" name="name" autocomplete="name" required></label>
        <div class="row top collapse-m"><label class="field grow"><span>Email</span><input class="input" type="email" name="email" autocomplete="email" required></label>
          <label class="field grow"><span>Phone</span><input class="input" type="tel" name="phone" autocomplete="tel" placeholder="+7 900 000-00-00"></label></div>
        <label class="field"><span>Delivery address (optional)</span><input class="input" name="address" autocomplete="street-address" placeholder="Street, house, apartment"></label>
        ${pwField("password", "Password", "new-password", "At least 8 characters with letters and numbers")}
        ${pwField("password2", "Repeat password", "new-password")}
        <label class="row small bold top"><input type="checkbox" name="terms" style="accent-color:var(--bloom);width:20px;height:20px;flex:none">I accept the terms of use and the privacy policy.</label>
        <button class="btn block">Create account</button>
      </form>
      <div class="row small" style="justify-content:center;gap:6px"><span class="muted bold">Already have an account?</span><a class="link" href="#/login">Sign in</a></div>`, { kind: "tulip" }));
    App.forms.registerCustomer = async (f) => {
      const next = nextHash();
      const u = await S.register({ ...f, role: "customer", terms: !!f.terms });
      toast(`Welcome, ${u.name.split(" ")[0]}!`);
      App.go(next || "#/");
    };

    // ---- seller: 3 steps ----
    const STEPS = ["Account", "Shop", "Documents"];
    App.route("/register/seller", null, () => {
      const st = (App.view.reg ||= { step: 0, f: { openFrom: 9, openTo: 20 }, docs: [] });
      const f = st.f;
      const v = (k) => esc(f[k] ?? "");
      const bodies = [
        `<label class="field"><span>Your full name</span><input class="input" name="name" value="${v("name")}" autocomplete="name" required></label>
         <div class="row top collapse-m"><label class="field grow"><span>Email</span><input class="input" type="email" name="email" value="${v("email")}" autocomplete="email" required></label>
           <label class="field grow"><span>Phone</span><input class="input" type="tel" name="phone" value="${v("phone")}" autocomplete="tel" required></label></div>
         ${pwField("password", "Password", "new-password", "At least 8 characters with letters and numbers")}
         ${pwField("password2", "Repeat password", "new-password")}`,
        `<label class="field"><span>Shop name</span><input class="input" name="shopName" value="${v("shopName")}" required placeholder="Bloom Studio"></label>
         <label class="field"><span>Shop address</span><input class="input" name="shopAddress" value="${v("shopAddress")}" required placeholder="Street, house"></label>
         <div class="row top"><label class="field grow"><span>Opens at</span><select class="select" name="openFrom">${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${+f.openFrom === h ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}</select></label>
           <label class="field grow"><span>Closes at</span><select class="select" name="openTo">${Array.from({ length: 24 }, (_, h) => h + 1).map((h) => `<option value="${h}" ${+f.openTo === h ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}</select></label></div>
         <label class="field"><span>About your shop (optional)</span><textarea class="textarea" name="about" placeholder="What makes your bouquets special?">${v("about")}</textarea></label>
         <div class="notice violet">${icon("store", "sm")}<span>Each seller account has exactly one shop.</span></div>`,
        `<div class="field"><span>Verification documents</span>
           <label class="dropzone"><input type="file" name="docs" multiple accept=".pdf,image/*" data-change="regDocs">${icon("doc", "lg")}<b>Upload files</b><span class="small muted">Business registration, ID document, shop lease. PDF or photos.</span></label>
           ${st.docs.length ? `<div class="col" style="gap:6px">${st.docs.map((d, i) => `<div class="row card flat" style="padding:10px">${icon("doc", "sm")}<span class="grow small bold">${esc(d)}</span><button type="button" class="icon-btn" style="width:36px;height:36px" data-act="regDocDel" data-i="${i}" aria-label="Remove ${esc(d)}">${icon("x", "xs")}</button></div>`).join("")}</div>` : ""}
         </div>
         <div class="notice lime">${icon("check", "sm")}<span>Your shop goes live right after sign-up, and you can publish products straight away. Admins review the documents later.</span></div>
         <label class="row small bold top"><input type="checkbox" name="terms" ${f.terms ? "checked" : ""} style="accent-color:var(--bloom);width:20px;height:20px;flex:none">I accept the seller terms, the commission and the privacy policy.</label>`,
      ];
      return layout("Seller sign-up", `
        <a class="row bold small" href="#/register" style="text-decoration:none">${icon("back", "sm")}Account type</a>
        <div><span class="badge lime">Seller</span><h1 class="h1" style="margin-top:10px">Open your flower shop</h1></div>
        <ol class="stepper-bar" aria-label="Steps">${STEPS.map((x, i) => `<li class="${i < st.step ? "done" : i === st.step ? "now" : ""}"><span>${i < st.step ? icon("check", "xs") : i + 1}</span>${x}</li>`).join("")}</ol>
        <form data-form="registerSeller" id="sellerForm" class="col" style="gap:14px">
          ${bodies[st.step]}
          <div class="row">${st.step ? `<button type="button" class="btn outline" data-act="regBack">Back</button>` : ""}<button class="btn grow">${st.step < 2 ? "Continue" : "Open my shop"}</button></div>
        </form>
        <div class="row small" style="justify-content:center;gap:6px"><span class="muted bold">Already selling with us?</span><a class="link" href="#/login">Sign in</a></div>`, { kind: "mix" });
    });
    const keepSeller = () => {
      const el = document.getElementById("sellerForm"); if (!el) return;
      const fd = Object.fromEntries(new FormData(el)); delete fd.docs;
      if (el.terms) fd.terms = el.terms.checked;
      Object.assign(App.view.reg.f, fd);
    };
    App.actions.regBack = () => { keepSeller(); App.view.reg.step--; App.render(); };
    App.actions.regDocs = (_, el) => { keepSeller(); App.view.reg.docs.push(...[...el.files].map((x) => x.name)); App.render(); };
    App.actions.regDocDel = ({ i }) => { keepSeller(); App.view.reg.docs.splice(+i, 1); App.render(); };
    App.forms.registerSeller = async () => {
      keepSeller();
      const st = App.view.reg; const f = st.f;
      if (st.step === 0) {
        if (!f.name?.trim() || !f.email?.trim() || !f.phone?.trim()) throw new Error("Fill in your name, email and phone");
        if (S.data.users.some((u) => u.email.toLowerCase() === f.email.trim().toLowerCase())) throw new Error("An account with this email already exists. Each email can have only one role.");
        if ((f.password || "").length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) throw new Error("Use at least 8 characters with letters and numbers");
        if (f.password !== f.password2) throw new Error("Passwords don't match");
        st.step = 1; return App.render();
      }
      if (st.step === 1) {
        if (!f.shopName?.trim() || !f.shopAddress?.trim()) throw new Error("Enter the shop name and address");
        if (+f.openFrom >= +f.openTo) throw new Error("Closing time must be after opening time");
        st.step = 2; return App.render();
      }
      const u = await S.register({ ...f, role: "florist", docs: st.docs, terms: !!f.terms });
      App.view.reg = null;
      toast("Your shop is live!");
      App.go("#/florist");
      return u;
    };
  }

  // =========================================================
  // Password recovery (shared; links differ for admin)
  // =========================================================
  const forgotView = (admin) => () => layout("Reset password", `
    <a class="row bold small" href="${admin ? "#/admin/login" : "#/login"}" style="text-decoration:none">${icon("back", "sm")}Sign in</a>
    <div><h1 class="h1">Forgot your password?</h1><p class="muted" style="margin:8px 0 0">Enter your email. If an account exists, we'll send a single-use link to set a new password.</p></div>
    <form data-form="${admin ? "adminForgot" : "forgot"}" class="col" style="gap:14px">
      <label class="field"><span>Email</span><input class="input" type="email" name="email" autocomplete="email" required></label>
      <button class="btn block">Send reset link</button>
    </form>
    <div id="resetSent"></div>`, { kind: "lily", admin });
  const forgotSubmit = (admin) => ({ email }) => {
    const token = S.requestReset(email);
    document.getElementById("resetSent").innerHTML = `
      <div class="notice lime">${icon("check", "sm")}<span>If an account exists for ${esc(email)}, a reset link is on its way. It works once and expires in 30 minutes.</span></div>
      ${token ? `<div class="card flat col" style="border-style:dashed;margin-top:10px"><span class="caps">Demo inbox</span><span class="small">In the real app this link arrives by email.</span><a class="btn sm dark" href="${admin ? "#/admin/reset/" : "#/reset/"}${token}">Open reset link</a></div>` : ""}`;
  };
  const resetView = (admin) => ({ params }) => layout("New password", S.resetValid(params.token) ? `
    <div><h1 class="h1">Set a new password</h1><p class="muted" style="margin:8px 0 0">This link works once.</p></div>
    <form data-form="${admin ? "adminReset" : "reset"}" class="col" style="gap:14px"><input type="hidden" name="token" value="${esc(params.token)}">
      ${pwField("password", "New password", "new-password", "At least 8 characters with letters and numbers")}
      ${pwField("password2", "Repeat new password", "new-password")}
      <button class="btn block">Save password</button></form>` : `
    <div><h1 class="h1">This link doesn't work</h1><p class="muted" style="margin:8px 0 0">It was already used or has expired.</p></div>
    <a class="btn block" href="${admin ? "#/admin/forgot" : "#/forgot"}">Request a new link</a>`, { kind: "lily", admin });
  const resetSubmit = (admin) => async ({ token, password, password2 }) => {
    await S.resetPassword(token, password, password2);
    toast("Password changed. Sign in with the new one.");
    App.go(admin ? "#/admin/login" : "#/login");
  };
  if (AREA !== "admin") {
    App.route("/forgot", null, forgotView(false)); App.forms.forgot = forgotSubmit(false);
    App.route("/reset/:token", null, resetView(false)); App.forms.reset = resetSubmit(false);
  }

  // =========================================================
  // Admin: sign in + 2FA
  // =========================================================
  if (AREA !== "client") {
    App.route("/admin/login", null, () => {
      if (S.me() && S.isAdmin()) { location.replace("#/admin"); return ""; }
      return layout("Admin sign in", `
        <div><h1 class="display" style="font-size:clamp(30px,4vw,42px)">Admin sign in</h1>
        <p class="muted" style="margin:8px 0 0">For marketplace staff only. Accounts are created by the Super Admin. Two-factor authentication is required.</p></div>
        <form data-form="adminSignin" class="col" style="gap:14px">
          <label class="field"><span>Work email</span><input class="input" type="email" name="email" autocomplete="username" required></label>
          ${pwField("password", "Password")}
          <div class="row between"><span class="small muted bold">${icon("lock", "xs")} 5 failed attempts lock the account for 15 min</span><a class="link small" href="#/admin/forgot">Forgot password?</a></div>
          <button class="btn block dark">Continue</button>
        </form>
        ${AREA === "mobile" ? `<a class="link small" href="#/login" style="text-align:center">Customer or seller? Sign in here</a>` : ""}
        ${demoBox(["superadmin"])}`, { kind: "roses", admin: true });
    });
    App.forms.adminSignin = async ({ email, password }) => {
      const r = await S.login(email, password, AREA === "mobile" ? "admin" : "admin");
      if (r.needs2FA) App.go("#/admin/2fa");
    };
    App.route("/admin/2fa", null, () => {
      const u = S.pending2FA();
      if (!u) { location.replace("#/admin/login"); return ""; }
      return layout("Two-factor authentication", `
        <a class="row bold small" href="#/admin/login" style="text-decoration:none">${icon("back", "sm")}Use another account</a>
        <div><span class="burst" style="background:var(--lime);width:64px;height:64px;border-radius:999px;display:grid;place-items:center;border:2px solid var(--ink)">${icon("shield")}</span>
        <h1 class="h1" style="margin-top:14px">${u.twoFA ? "Enter your 2FA code" : "Set up two-factor authentication"}</h1>
        <p class="muted" style="margin:8px 0 0">${u.twoFA ? `Open your authenticator app and enter the 6-digit code for ${esc(u.email)}.` : "This is your first sign-in. Add Flower Shop Admin to your authenticator app, then enter the 6-digit code it shows."}</p></div>
        <form data-form="admin2fa" class="col" style="gap:14px">
          <label class="field"><span>6-digit code</span><input class="input otp" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="••••••"></label>
          <button class="btn block dark">Verify and sign in</button>
        </form>
        <div class="card flat small" style="border-style:dashed;background:#fff"><b>Demo:</b> the code is <b>${S.DEMO_2FA}</b>.</div>`, { kind: "roses", admin: true });
    });
    App.forms.admin2fa = ({ code }) => { const u = S.verify2FA(code); toast(`Welcome, ${u.name.split(" ")[0]}`); App.go("#/admin"); };
    App.route("/admin/forgot", null, forgotView(true)); App.forms.adminForgot = forgotSubmit(true);
    App.route("/admin/reset/:token", null, resetView(true)); App.forms.adminReset = resetSubmit(true);
  }
})();
