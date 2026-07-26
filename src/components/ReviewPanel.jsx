import { useBundle } from "../context/BundleContext";

export default function ReviewPanel() {
  const {
    groupedLineItems = { cameras: [], sensors: [], accessories: [], plan: [], shipping: [] },
    totals = { oneTimeSubtotal: 0, monthly: 0, savings: 0, oneTimeOriginal: 0 },
    lineItems = [],
    increment,
    decrement,
    toggleItem,
    saveForLater,
    savedAt,
    toast,
  } = useBundle();

  const hasItems = lineItems.length > 0;
  const groupLabels = {
    cameras: "Cameras",
    sensors: "Sensors",
    accessories: "Accessories",
    plan: "Plan",
    shipping: "Shipping",
  };

  return (

   <div className="review-panel">
   <div className="card review-card review-card--highlight">

        <div className="card-body">
          <div className="d-flex align-items-center gap-2 mb-1">

            <i className="fa-solid fa-shield-halved text-primary" />
              <h5 className="mb-0"> Your security system </h5>
          </div>
          <p className="text-muted small mb-3">
            Review your personalized protection system designed
            to keep what matters most safe.
          </p>

          {hasItems ? (
            <> {Object.keys(groupLabels).map((groupKey) => {

                const items = groupedLineItems[groupKey];
                if (!items || items.length === 0) {
                  return null;}
                return (
                  <div className="review-group mb-3"  key={groupKey} >

                    <div className="text-uppercase text-muted small-xs fw-semibold mb-2">
                      {groupLabels[groupKey]}
                    </div>
                    <div className="d-flex flex-column gap-2">

                      {items.map((item) => {
                        const lineTotal = item.price * item.qty;
                        const hasDiscount =  typeof item.originalPrice === "number" &&
                          item.originalPrice > item.price;

                        const lineOriginalTotal =  hasDiscount    ? item.originalPrice * item.qty    : null;

                        return (

                       <div   className="d-flex align-items-center gap-2 review-line-item"   key={`${item.productId}-${item.variantId}`} >

                      {item.image ? ( <img  src={item.image}  alt={item.title}   className="review-thumb" />
                            ) : (

                              <div className="review-thumb review-thumb-placeholder">
                                <i className="fa-solid fa-check" />  </div>
                            )}
                            {/* Product Info */}
                            {/* ================= */}
                            <div className="flex-grow-1 min-w-0">

                          <div className="small fw-semibold text-truncate">  {item.title}</div>

                           {item.variantName && ( <div className="text-muted small-xs"> {item.variantName} </div> )} </div>

                            {item.selectionType === "stepper" ? (
                               <div  className="btn-group btn-group-sm stepper stepper-compact"  role="group">
                                <button type="button"       className="btn btn-outline-secondary stepper-btn"

                                  onClick={() =>
                                    decrement(    item.productId,    item.variantId
                                    )  } >
                                  <i className="fa-solid fa-minus" />
                                </button>
                                <span className="stepper-value"> {item.qty} </span>
                                {/* Plus +++++++++++++++++ */}
                                <button  type="button" className="btn btn-outline-secondary stepper-btn"
                                  onClick={() =>
                                    increment(
                                      item.productId,
                                      item.variantId )}>

                                  <i className="fa-solid fa-plus" />
                                </button>

                              </div>
                            ) : (

                              <button type="button"   className="btn btn-sm btn-link text-danger p-0"
                                onClick={() => {
                                  if (item.selectionType === "toggle") {  toggleItem(item.productId);

                                  } else {

                                    decrement(
                                      item.productId,
                                      item.variantId
                                    ); } }} >

                                <i className="fa-solid fa-xmark" /> </button>

                            )}
                            {/* Price */}
                            <div className="text-end price-block-compact">
                              {/* Old Price */}

                              {hasDiscount && (

                                <div className="price-original price-original-compact">
                                  ${lineOriginalTotal.toFixed(2)}
                                  {item.unit || ""}
                                </div>   )}
                              {/* Current Price */}

                              <span className={  hasDiscount
                                    ? "price-current"
                                    : "fw-semibold"
                                }  >

                                {lineTotal === 0   ? "FREE"
                                  : `$${lineTotal.toFixed(2)}${item.unit || ""}`
                                }  </span>

                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            // Cart Empty
            <div className="text-center text-muted py-4">
              <i className="fa-solid fa-cart-shopping fa-lg mb-2 d-block" />
              Your cart is empty. Choose a camera to get started.
            </div>
          )}
          <hr />
        {/* Subtotal */}
          {/* ================================================= */}
          <div className="d-flex justify-content-between small mb-1">

            <span className="text-muted">   Subtotal   </span>
            <span>  ${totals.oneTimeSubtotal.toFixed(2)} </span>
          </div>
          {/* Monthly */}
          {totals.monthly > 0 && (

            <div className="d-flex justify-content-between small mb-1">

              <span className="text-muted">   Monthly plan </span>

              <span>   ${totals.monthly.toFixed(2)}/mo </span>
            </div>
          )}
          {/* Savings */}
          {totals.savings > 0 && (

           <div className="d-flex justify-content-between small mb-1 text-success">

              <span> You're saving </span>
            <span>    -${totals.savings.toFixed(2)}  </span>
            </div>
          )}
          {/* ====================================== */}
          {/* Satisfaction */}
          <div className="text-center my-3">
            <div className="satisfaction-badge mx-auto mb-2">
              <i className="fa-solid fa-award" /><span>  100%</span>
            </div>
            {totals.savings > 0 && (

              <div className="text-success small fw-semibold">

                Congrats! You're saving {" "}
                ${totals.savings.toFixed(2)} {" "}  on your security bundle.
              </div>
            )}
          </div>
          {/* ====================================== */}
          {/* Final Price */}

          <div className="text-center mb-3">

            {totals.oneTimeOriginal >
              totals.oneTimeSubtotal && (

              <div className="text-muted text-decoration-line-through">
   ${totals.oneTimeOriginal.toFixed(2)}
 </div>      )}
            <div className="display-6 fw-bold text-primary">
              ${totals.oneTimeSubtotal.toFixed(2)}
            </div>
 </div>

          {/* Checkout */}
          <button   type="button" className="btn btn-primary checkout-btn w-100 py-2 fw-semibold"
            disabled={!hasItems}  >  Checkout</button>
          {/* ====================================== */}
          {/* Save */}

          <div className="text-center mt-2">

            <button    type="button"  className="btn btn-link btn-sm text-decoration-underline"
              onClick={saveForLater} >
              Save my system for later
            </button>
          </div>

          {savedAt && (

            <div className="text-center text-muted small-xs mt-1">
               Saved {new Date(savedAt).toLocaleString()}
            </div>
          )}
        </div>
      </div>

      <div className="card review-card mt-3">
        <div className="card-body d-flex gap-3 align-items-center">
          <div className="satisfaction-badge satisfaction-badge-sm">
            <i className="fa-solid fa-rotate-left" />
<span>  100%</span>

          </div>
          <div>
            <h6 className="mb-1"> 30-day hassle-free returns</h6>
            <p className="text-muted small mb-0">
              If you're not totally in love with the product, we will refund you 100%
            </p>
          </div>
        </div>
      </div>
      {/* ====================================== */}
      {/* Toast */}
      {/* ============================================== */}
      {toast && (
        <div className="toast-banner"> <i className="fa-solid fa-circle-check me-2" />  {toast}</div>
      )}
    </div>
  );
}