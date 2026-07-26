import { useState, useEffect } from "react";
import { useBundle } from "../context/BundleContext";

function ProductCard({ product }) {
  const {
    getQty,
    increment,
    decrement,
    selectRadio,
    toggleItem,
    isToggled,
  } = useBundle();

  const [activeVariantId, setActiveVariantId] = useState(null);
  const [localQty, setLocalQty] = useState(0);
  const variants = product.variants || [];

  const activeVariant =
    variants.find((variant) => variant.id === activeVariantId) ||
    variants[0] ||
    null;

  useEffect(() => {
    if (variants.length > 0 && activeVariantId === null) {
      const variantWithQty = variants.find(
        (variant) => getQty(product.id, variant.id) > 0
      );

      if (variantWithQty) {
        setActiveVariantId(variantWithQty.id);
      } else {
        setActiveVariantId(variants[0].id);
      }
    }
  }, [variants, activeVariantId, getQty, product.id]);

  useEffect(() => {
    if (activeVariant) {
      const qty = getQty(product.id, activeVariant.id);
      setLocalQty(qty);
    }
  }, [activeVariant, getQty, product.id]);

  // btn +
  function handleIncrement() {
    if (activeVariant) {
      increment(product.id, activeVariant.id);
      setLocalQty(localQty + 1);
    }
  }

  // btn -
  function handleDecrement() {
    if (activeVariant && localQty > 0) {
      decrement(product.id, activeVariant.id);
      setLocalQty(localQty - 1);
    } }

  const isSelected = localQty > 0 || isToggled(product.id);
  const maxQtyReached = product.maxQty
    ? localQty >= product.maxQty : false;

  // ==================================================
  // Radio Product
  // ================================================

  if (product.selectionType === "radio") {
    const price = Number(product.price ?? 0);

    const hasDiscount =
      typeof product.originalPrice === "number" &&
      product.originalPrice > price;

    return (
      <div
        className={`card product-card mb-3 ${
          isSelected ? "border-primary product-card-active" : ""
        }`}
        onClick={() => selectRadio(product.id, product.group)}
      >
        {/* Badge */}
        {product.badge && (
          <span className="badge-grid">  {product.badge}</span>
        )}

        <div className="card-body d-flex gap-3 align-items-center">

          <input   type="radio"  className="form-check-input flex-shrink-0"
            checked={isSelected}
            onChange={() => selectRadio(product.id, product.group)}
          />
          {product.image && (
            <img src={product.image} alt={product.title} className="product-thumb" />
          )}

          {/* Product information */}
          <div className="flex-grow-1">

            <h6 className="mb-0"> {product.title} </h6>

            <p className="text-muted small mb-1">
              {product.description}
                <> <a className="learn-more-link" > Learn More</a></>
            </p>
          </div>

          {/* Price */}
          <div className="text-end price-block">

            {hasDiscount && (
              <div className="price-original small">
                ${Number(product.originalPrice).toFixed(2)}
                {product.unit || ""}
              </div>
            )}

            <div
              className={
                hasDiscount
                  ? "price-current"
                  : "fw-semibold"
              }
            >
              {price === 0
                ? "FREE"
                : `$${price.toFixed(2)}${product.unit || ""}`}
            </div>
          </div>
        </div>
      </div>
    );
  }
  // ==============================================
  // Toggle Product
  // ==================================================

  if (product.selectionType === "toggle") {
    const on = isToggled(product.id);

    const price = Number(product.price ?? 0);

    const hasDiscount =
      typeof product.originalPrice === "number" &&
      product.originalPrice > price;

    return (
      <div
        className={`card product-card mb-3 ${
          on ? "border-primary product-card-active" : ""
        }`}
      >

        {/* Badge */}
        {product.badge && ( <span className="badge-grid"> {product.badge} </span>   )}
        <div className="card-body d-flex gap-3 align-items-center">

          {/* Product information */}
          <div className="flex-grow-1">

            <h6 className="mb-0">   {product.title} </h6>

            <p className="text-muted small mb-0">
              {product.description} <> <a className="learn-more-link" > Learn More</a></>
            </p>
          </div>

          {/* Price */}
          <div className="text-end price-block">

            {hasDiscount && (
              <div className="price-original small">
                ${Number(product.originalPrice).toFixed(2)}
              </div>
            )}

            <div className={
                hasDiscount
                  ? "price-current" : "fw-semibold"
              }
            >
              {price === 0 ? "FREE" : `$${price.toFixed(2)}`}
            </div>
            </div>

          {/* Toggle */}
          <div className="form-check form-switch ms-2">

            <input  className="form-check-input"   type="checkbox"  role="switch"
              checked={on}
              onChange={() => toggleItem(product.id)}/>

          </div>
        </div>
      </div>
    );
  }

  // لو مفيش variants
  if (!activeVariant) {
    return null;
  }
  const variantPrice = Number(
    activeVariant.price ?? product.price ?? 0
  );

  const variantOriginalPrice =
    activeVariant.originalPrice ??
    product.originalPrice;

  const hasDiscount =
    typeof variantOriginalPrice === "number" &&
    variantOriginalPrice > variantPrice;

  return (
    <div
      className={`card product-card mb-3 ${  isSelected  ? "border-primary product-card-active"  : "" }`} >

      {/* Badge */}
      {product.badge && (  <span className="badge-grid">      {product.badge}    </span>  )}

      <div className="card-body">
        <div className="d-flex gap-3">

          {/* Image */}
          {product.image && (
            <img src={product.image} alt={product.title} className="product-thumb flex-shrink-0" />
          )}
          <div className="flex-grow-1">

            <h6 className="mb-0">  {product.title} </h6>

            {/* Description */}
            <p className="text-muted small mb-1">
              {product.description}
                <> <a className="learn-more-link" > Learn More</a></>
            </p>
            {/* ========================= */}
            {/* Variants */}
            {/* ============================= */}

            {variants.length > 1 && (
              <div className="d-flex align-items-center gap-2 my-2 flex-wrap">

                {variants.map((variant) => (

                  <button key={variant.id}   type="button"
                    className={`variant-chip d-flex align-items-center gap-1 ${
                      activeVariantId === variant.id ? "variant-chip-active"  : "" }`}
                    onClick={() =>
                      setActiveVariantId(variant.id)
                    }
                  >
                    {activeVariantId === variant.id ? (

                      <i className="fa-solid fa-check variant-check" />
                    ) : (
                      variant.swatch && (
                        <span   className="variant-swatch"
                          style={{  backgroundColor: variant.swatch, }}/>
                      )

                    )}{variant.name}
                  </button>
                ))}
              </div>
             )}

            <div className="d-flex align-items-center justify-content-between mt-2">

              {/* Quantity */}
              {/* ==================================== */}
              <div  className="btn-group btn-group-sm stepper"  role="group" >
                {/* btn -------------- */}
                <button  type="button"  className="btn btn-outline-secondary stepper-btn"
                  onClick={handleDecrement}
                  disabled={localQty <= 0}
                >
                  <i className="fa-solid fa-minus" />
                </button>

                {/* Quantity */}
                <span className="stepper-value">   {localQty} </span>

                {/*  btn ++++++++++++++++++++ */}
                <button type="button"
                  className="btn btn-outline-secondary stepper-btn"
                  onClick={handleIncrement}
                  disabled={maxQtyReached}
                >
                  <i className="fa-solid fa-plus" />
                </button>
              </div>

              {/* ============================= */}
              {/* Price           */}
              {/* ======================================== */}

              <div className="text-end price-block">

                {hasDiscount && (
                  <div className="price-original small">
                    ${Number(variantOriginalPrice).toFixed(2)}
                    {product.unit || ""}
                  </div>
                )}

                <div className={ hasDiscount   ? "price-current"  : "fw-semibold" }>
                  {variantPrice === 0  ? "FREE" : `$${variantPrice.toFixed(2)}${product.unit || ""}`}

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Builder() {
  const {
    steps,
    products,
    activeStep,
    setActiveStep,
    getSelectedCountForStep,
  } = useBundle();

  return (
    <div className="accordion builder-accordion" id="builderAccordion">
      {steps.map((step, idx) => {

        const isOpen = activeStep === step.id;
        const stepProducts = products.filter((product) =>
          step.groups.includes(product.group)
        );

        const selectedCount = getSelectedCountForStep(step);

        return (
          <div   className="accordion-item"   key={step.id} >
            <h2 className="accordion-header">

              <button className={`accordion-button ${
                  isOpen ? "" : "collapsed"
                }`}
                onClick={() =>
                  setActiveStep(
                 isOpen ? null : step.id
                  )  }>
                <div className="d-flex flex-column w-100">

                <span className="step-label">  STEP {idx + 1} OF {steps.length} </span>
                  <div className="d-flex justify-content-between align-items-center">

                    <span>  <i   className={`fa-solid ${step.icon}`} />{" "} {step.title} </span>

                    {selectedCount > 0 && (
                      <span className="text-primary small fw-semibold">
                        {selectedCount} selected
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </h2>

            {/* Accordion Content */}
            <div  className={`accordion-collapse collapse ${
                isOpen ? "show" : ""
              }`} >
              <div className="accordion-body">
                
                <div  className={  step.id === "cameras"    ? "product-grid"    : ""} >
                  {stepProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Next Button */}
                {step.nextLabel && (
                  <button className="btn btn-outline-primary w-100 mt-2"
                    onClick={() => {
                      const nextStep =  steps[idx + 1];
                      if (nextStep) {
                        setActiveStep(nextStep.id);
                      }
                    }} >
                    {step.nextLabel}
                  </button>
                )}
              </div>
            </div>
          </div>
        ); })}
    </div>
  );
}
