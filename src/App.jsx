import { BundleProvider, useBundle } from "./context/BundleContext";
import Builder from "./components/Builder";
import ReviewPanel from "./components/ReviewPanel";
import "./App.css";

function AppContent() {
  const { groupedLineItems, totals, saveForLater, savedAt, toast, lineItems, increment, decrement, toggleItem } = useBundle();

  return (
    <div className="bundle-app py-4 py-lg-5">
      <div className="container-fluid px-3 px-lg-5">
        <header className="mb-4">
          <h1 className="h3 fw-bold mb-1">Let's get started!</h1>
          <p className="text-muted mb-0">Build a security system tailored to your home in four quick steps.</p>
        </header>

        <div className="row g-4">
          <div className="col-12 col-lg-7">
            <Builder />
          </div>
          <div className="col-12 col-lg-5">
            <ReviewPanel
              groupedLineItems={groupedLineItems}
              totals={totals}
              saveForLater={saveForLater}
              savedAt={savedAt}
              toast={toast}
              lineItems={lineItems}
              increment={increment}
              decrement={decrement}
              toggleItem={toggleItem}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BundleProvider>
      <AppContent />
    </BundleProvider>
  );
}
