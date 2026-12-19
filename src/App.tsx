import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { STARTERS, clearStart, pendingStart, rememberStart } from "./data/starters";
import { openStarter } from "./lib/starters";
import { setAnalyticsConsent, track, screenName } from "./lib/analytics";
import { latestConsents } from "./lib/supabase";
import { useAuth } from "./lib/auth";
import { Spinner, TabBar } from "./components/ui";
import About from "./screens/About";
import { SignUp, LogIn, ResetPassword, SetNewPassword } from "./screens/Auth";
import Library from "./screens/Library";


// Screens load on demand, so the login screen and the library open fast.
const AddText = lazy(() => import("./screens/AddText"));
const Session = lazy(() => import("./screens/Session"));
const Grammar = lazy(() => import("./screens/Grammar"));
const Rule = lazy(() => import("./screens/Rule"));
const Practice = lazy(() => import("./screens/Practice"));
const FalseFriends = lazy(() => import("./screens/FalseFriends"));
const FixMistakes = lazy(() => import("./screens/FixMistakes"));
const Reference = lazy(() => import("./screens/Reference"));
const Conjugation = lazy(() => import("./screens/Conjugation"));
const Irregular = lazy(() => import("./screens/Irregular"));
const Translate = lazy(() => import("./screens/Translate"));
const Progress = lazy(() => import("./screens/Progress"));
const MyWords = lazy(() => import("./screens/MyWords"));
const Review = lazy(() => import("./screens/Review"));
const Profile = lazy(() => import("./screens/Profile"));
const Privacy = lazy(() => import("./screens/Privacy"));
const ConsentHistory = lazy(() => import("./screens/ConsentHistory"));
const Install = lazy(() => import("./screens/Install"));

/** A visitor followed "read this fable in the app": remember it and ask them to create an account. */
function RememberStart() {
  const { slug } = useParams();
  const known = STARTERS.some((st) => st.slug === slug);
  if (known) rememberStart(slug!);
  return <Navigate to={known ? "/signup" : "/"} replace />;
}

/** A member followed the same link: open the classic now. */
function OpenStart() {
  const { slug } = useParams();
  const nav = useNavigate();
  useEffect(() => {
    const st = STARTERS.find((s) => s.slug === slug);
    if (!st) return void nav("/", { replace: true });
    clearStart();
    openStarter(st, "link").then((id) => nav(`/session/${id}`, { replace: true }), () => nav("/", { replace: true }));
  }, [slug]);
  return <div className="screen" style={{ alignItems: "center", paddingTop: 80 }}><Spinner /></div>;
}

/** After sign-up and login, open the classic the visitor chose before creating the account. */
function PendingStart() {
  const nav = useNavigate();
  useEffect(() => {
    const st = pendingStart();
    if (!st) return;
    clearStart();
    openStarter(st, "after_signup").then((id) => nav(`/session/${id}`, { replace: true }), () => {});
  }, []);
  return null;
}

const NO_TABS = ["/session", "/review", "/add", "/privacy", "/consents", "/practice"];

export default function App() {
  const { session, loading, recovering } = useAuth();
  const loc = useLocation();
  const uid = session?.user.id;

  // statistics only for people who agreed to them
  useEffect(() => {
    if (!uid) return setAnalyticsConsent(false);
    latestConsents().then((c) => {
      setAnalyticsConsent(!!c.analytics);
      track("page_view", screenName("#" + window.location.hash.slice(1)));
    });
  }, [uid]);
  useEffect(() => {
    track("page_view", screenName("#" + loc.pathname));
  }, [loc.pathname]);

  if (loading)
    return (
      <div className="app" style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <Spinner />
      </div>
    );

  if (recovering) return <div className="app"><SetNewPassword /></div>;

  if (!session)
    return (
      <div className="app">
        <Suspense fallback={<div className="screen" style={{ alignItems: "center", paddingTop: 80 }}><Spinner /></div>}><Routes>
          <Route path="/login" element={<LogIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/reset" element={<ResetPassword />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/about" element={<About />} />
          <Route path="/install" element={<Install />} />
          <Route path="/start/:slug" element={<RememberStart />} />
          <Route path="*" element={<LogIn />} />
        </Routes></Suspense>
      </div>
    );

  const showTabs = !NO_TABS.some((p) => loc.pathname.startsWith(p));
  return (
    <div className="app">
      <PendingStart />
      <Suspense fallback={<div className="screen" style={{ alignItems: "center", paddingTop: 80 }}><Spinner /></div>}><Routes>
        <Route path="/" element={<Library />} />
        <Route path="/add" element={<AddText />} />
        <Route path="/session/:id" element={<Session />} />
        <Route path="/grammar" element={<Grammar />} />
        <Route path="/grammar/:id" element={<Rule />} />
        <Route path="/practice/:id" element={<Practice />} />
        <Route path="/false-friends" element={<FalseFriends />} />
        <Route path="/fix" element={<FixMistakes />} />
        <Route path="/reference" element={<Reference />} />
        <Route path="/reference/verb/:verb" element={<Conjugation />} />
        <Route path="/reference/irregular" element={<Irregular />} />
        <Route path="/reference/translate" element={<Translate />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/words" element={<MyWords />} />
        <Route path="/review/:mode" element={<Review />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/about" element={<About />} />
        <Route path="/install" element={<Install />} />
        <Route path="/consents" element={<ConsentHistory />} />
        <Route path="/start/:slug" element={<OpenStart />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes></Suspense>
      {showTabs && <TabBar />}
    </div>
  );
}
