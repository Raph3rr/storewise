import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import html2canvas from "html2canvas";
import api from "../services/api.js";
import Loader from "../components/common/Loader.jsx";
import Button from "../components/common/Button.jsx";

const money = (value) => `₦${Number(value || 0).toLocaleString()}`;

const captureA4Page = async (element) => {
  const source = await html2canvas(element, {
    backgroundColor: "#ffffff",
    scale: 2,
    useCORS: true,
    logging: false,
    windowWidth: 794,
    windowHeight: Math.max(window.innerHeight, 1123),
    onclone: (clonedDocument) => {
      clonedDocument
        .querySelectorAll("[data-export-status]")
        .forEach((label) => {
          label.style.display = "grid";
          label.style.placeItems = "center";
          label.style.direction = "ltr";
          label.style.writingMode = "horizontal-tb";
          label.style.unicodeBidi = "isolate";
          label.style.whiteSpace = "nowrap";
          label.style.textAlign = "center";
          label.style.lineHeight = "1";
        });
    },
  });
  const page = document.createElement("canvas");
  page.width = 1240;
  page.height = 1754;
  const context = page.getContext("2d");
  if (!context) throw new Error("Could not prepare the receipt page.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, page.width, page.height);
  const padding = 48;
  const scale = Math.min(
    (page.width - padding * 2) / source.width,
    (page.height - padding * 2) / source.height,
  );
  const width = source.width * scale;
  const height = source.height * scale;
  context.drawImage(source, (page.width - width) / 2, padding, width, height);
  return page;
};

const PublicReceipt = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const receiptRef = useRef(null);

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [shareSupported, setShareSupported] = useState(false);
  const [sharing, setSharing] = useState(false);
  const isDark = document.documentElement.dataset.theme === "dark";
  const secondaryButtonClass = isDark
    ? "!border !border-[#394D60] !bg-[#1A2A39] !text-[#DCEAF6] hover:!bg-[#26394B]"
    : "!border !border-[#C8D8E7] !bg-[#E8EFF6] !text-[#1F3A5F] hover:!bg-[#DCE8F2]";

  useEffect(() => {
    setShareSupported(Boolean(navigator.share && navigator.canShare));
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data: response } = await api.get(`/receipts/public/${token}`);
        if (active) setData(response.receipt);
      } catch (err) {
        if (active)
          setError(
            err.response?.data?.message || "This receipt could not be found",
          );
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [token]);

  const handleBack = () => {
    if (location.state?.from) {
      navigate(location.state.from);
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const handleShare = async () => {
    if (!receiptRef.current || !data || sharing) return;
    try {
      setSharing(true);
      const canvas = await captureA4Page(receiptRef.current);
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) throw new Error("Could not create receipt image.");
      const file = new File(
        [blob],
        `storewise-receipt-${token.slice(0, 8)}.png`,
        { type: "image/png" },
      );
      if (
        !navigator.share ||
        !navigator.canShare ||
        !navigator.canShare({ files: [file] })
      ) {
        window.alert(
          "Your browser does not support sharing the receipt image.",
        );
        return;
      }
      await navigator.share({
        title: `Receipt from ${data.business.name}`,
        text: `Receipt from ${data.business.name}`,
        files: [file],
      });
    } catch (err) {
      if (err?.name !== "AbortError")
        console.error("Failed to share receipt:", err);
    } finally {
      setSharing(false);
    }
  };

  const screenClass = `min-h-screen flex justify-center px-4 py-7 sm:px-6 sm:py-10 print:bg-white print:px-0 print:py-0 ${isDark ? "bg-[#111A24] text-[#E6EDF4]" : "bg-[#F2F5F8] text-[#263238]"}`;
  if (loading)
    return (
      <div className={screenClass}>
        <Loader label="Loading receipt..." />
      </div>
    );
  if (error)
    return (
      <div className={`${screenClass} items-center justify-center`}>
        <p className="max-w-md text-center text-sm">{error}</p>
      </div>
    );

  const { business, sale } = data;
  const receiptSettings = business.receiptSettings || {};
  const receiptNo = `REC-${token.slice(0, 8).toUpperCase()}`;
  const saleDate = new Date(sale.createdAt);
  const businessLocation =
    receiptSettings.showAddress === false
      ? ""
      : [business.address, business.city, business.state]
          .filter(Boolean)
          .join(", ");
  const businessContact = [
    receiptSettings.showPhone === false ? null : business.phone,
    receiptSettings.showEmail === false ? null : business.email,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <main className={screenClass}>
      <style>{`@page{size:A4 portrait;margin:10mm}@media print{html,body{margin:0!important;background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}.storewise-a4-print{width:100%!important;max-width:none!important;overflow:visible!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}.storewise-a4-print tr,.storewise-a4-print header,.storewise-a4-print section,.storewise-a4-print footer{break-inside:avoid;page-break-inside:avoid}}`}</style>
      <div className="w-full max-w-4xl">
        <div className="mb-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end print:hidden">
          <Button
            type="button"
            variant="secondary"
            className={`w-full sm:w-auto ${secondaryButtonClass}`}
            onClick={handleBack}
          >
            Back
          </Button>
          {shareSupported && (
            <Button
              type="button"
              className="w-full sm:w-auto"
              onClick={handleShare}
              disabled={sharing}
            >
              {sharing ? "Preparing receipt..." : "Share receipt"}
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            className={`w-full sm:w-auto ${secondaryButtonClass}`}
            onClick={() => window.print()}
          >
            Print / Save as PDF
          </Button>
        </div>

        <article
          ref={receiptRef}
          className="storewise-a4-print overflow-hidden rounded-xl border border-[#D7E0E9] bg-white text-[#1E2937] shadow-[0_12px_36px_rgba(31,58,95,0.12)] print:rounded-none print:border-0 print:shadow-none print:overflow-visible"
        >
          <header className="grid sm:grid-cols-[1.12fr_.88fr]">
            <section className="overflow-hidden bg-[#1F3A5F] px-6 py-7 text-white sm:px-8 sm:py-9">
              <div className="flex items-start gap-4">
                {receiptSettings.showLogo !== false &&
                  (business.logo ? (
                    <img
                      src={business.logo}
                      alt={`${business.name} logo`}
                      className="h-16 w-16 shrink-0 rounded-md object-contain"
                    />
                  ) : (
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-md border border-white/30 bg-white/10 text-center text-2xl font-bold leading-none">
                      {business.name?.charAt(0)?.toUpperCase() || "B"}
                    </div>
                  ))}
                <div className="min-w-0 pt-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C8DDEE]">
                    Business
                  </p>
                  <h2 className="mt-1 break-words text-xl font-semibold tracking-tight">
                    {business.name}
                  </h2>
                  {receiptSettings.showSlogan !== false && business.slogan && (
                    <p className="mt-1 text-xs leading-5 text-[#D5E2ED]">
                      {business.slogan}
                    </p>
                  )}
                  {businessLocation && (
                    <p className="mt-3 text-xs leading-5 text-[#D5E2ED]">
                      {businessLocation}
                    </p>
                  )}
                  {businessContact && (
                    <p className="text-xs leading-5 text-[#D5E2ED]">
                      {businessContact}
                    </p>
                  )}
                </div>
              </div>
            </section>
            <section className="flex flex-col justify-between bg-[#E8EFF6] px-6 py-7 sm:px-8 sm:py-9">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.19em] text-[#2B6F9F]">
                  Payment receipt
                </p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#1F3A5F]">
                  Receipt
                </h1>
                <p className="mt-2 text-sm font-semibold text-[#42576B]">
                  {receiptNo}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#6A7D8F]">
                    Sale date
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#263238]">
                    {saleDate.toLocaleDateString()}
                  </p>
                  <p className="text-xs text-[#65717A]">
                    {saleDate.toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <span
                  data-export-status
                  className="inline-grid min-h-7 min-w-[3.25rem] shrink-0 place-items-center whitespace-nowrap rounded-full border border-[#B9D8C8] bg-[#E7F3EC] px-3 py-1.5 text-center text-xs font-bold uppercase leading-none tracking-normal text-[#23734D]"
                  style={{
                    direction: "ltr",
                    writingMode: "horizontal-tb",
                    unicodeBidi: "isolate",
                  }}
                >
                  Paid
                </span>
              </div>
            </section>
          </header>

          <div className="px-5 py-6 sm:px-9 sm:py-8">
            <section className="grid gap-4 sm:grid-cols-[1.25fr_.75fr]">
              <div className="rounded-lg border border-[#DCE4EC] border-l-4 border-l-[#2B6F9F] bg-[#F7F9FC] p-4 sm:p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#65717A]">
                  Received from
                </p>
                <p className="mt-2 break-words text-base font-semibold text-[#263238]">
                  {sale.customerName || "Walk-in customer"}
                </p>
              </div>
              <div className="rounded-lg border border-[#DCE4EC] p-4 sm:p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#65717A]">
                  Reference
                </p>
                <p className="mt-2 break-all text-sm font-semibold text-[#1F3A5F]">
                  {receiptNo}
                </p>
              </div>
            </section>

            <div className="mt-7 overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-left">
                <thead>
                  <tr className="bg-[#1F3A5F] text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                    <th className="w-[30%] rounded-l-md px-3 py-3 pr-2 sm:px-4">
                      Item
                    </th>
                    <th className="w-[12%] whitespace-nowrap px-1 py-3 text-center tracking-normal">
                      Qty
                    </th>
                    <th className="w-[26%] px-1 py-3 text-right">Unit price</th>
                    <th className="w-[32%] rounded-r-md whitespace-nowrap px-1 py-3 text-right sm:px-4">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sale.items.map((item, index) => (
                    <tr
                      key={`${item.name}-${index}`}
                      className="border-b border-[#E7EDF2] align-top even:bg-[#F7F9FC]"
                    >
                      <td className="break-words px-3 py-4 pr-2 text-xs font-medium leading-5 text-[#263238] sm:px-4 sm:text-sm">
                        {item.name}
                      </td>
                      <td className="px-1 py-4 text-center text-xs text-[#52606D] sm:text-sm">
                        {item.quantity}
                      </td>
                      <td className="px-1 py-4 text-right text-xs text-[#52606D] sm:text-sm">
                        {money(item.price)}
                      </td>
                      <td className="whitespace-nowrap px-1 py-4 text-right text-[11px] font-semibold tracking-tight text-[#263238] tabular-nums sm:px-4 sm:text-sm">
                        {money(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <section className="mt-6 flex justify-end">
              <div className="flex w-full items-center justify-between gap-4 rounded-lg bg-[#1F3A5F] px-5 py-5 text-white sm:max-w-sm sm:px-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C8DDEE]">
                    Total received
                  </p>
                  <p className="mt-1 text-xs text-[#D5E2ED]">
                    Payment complete
                  </p>
                </div>
                <p className="text-xl font-bold tracking-tight sm:text-2xl">
                  {money(sale.total)}
                </p>
              </div>
            </section>

            <footer className="mt-8 flex flex-col gap-3 border-t border-[#DCE4EC] pt-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
              <p className="text-sm font-medium text-[#52606D]">
                {business.receiptSettings?.footerMessage ||
                  "Thank you for your business."}
              </p>
              <p className="text-[10px] text-[#8A98A6]">
                Prepared with{" "}
                <span className="font-semibold text-[#2B6F9F]">StoreWise</span>
              </p>
            </footer>
          </div>
        </article>
      </div>
    </main>
  );
};

export default PublicReceipt;
