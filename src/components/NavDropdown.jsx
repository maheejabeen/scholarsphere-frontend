import { useEffect, useId, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

/**
 * A small accessible dropdown for the desktop navigation.
 * Opens on click or keyboard (Enter/Space), closes on Escape, outside click or navigation.
 */
export default function NavDropdown({ label, items }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapperRef = useRef(null);
  const location = useLocation();
  const isActive = items.some(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  );

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function onPointerDown(event) {
      if (!wrapperRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        wrapperRef.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="nav-dropdown" ref={wrapperRef}>
      <button
        type="button"
        className={`nav-link nav-link--button nav-dropdown__toggle${isActive ? " active" : ""}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
      >
        {label}
        <span className="nav-dropdown__caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul className="nav-dropdown__menu" id={menuId}>
          {items.map((item) => (
            <li key={item.to}>
              {item.onClick ? (
                <button type="button" className="nav-dropdown__item" onClick={item.onClick}>
                  {item.label}
                </button>
              ) : (
                <NavLink className="nav-dropdown__item" to={item.to} end={item.end}>
                  {item.label}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
