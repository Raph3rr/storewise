import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import html2canvas from "html2canvas";
import api from "../services/api.js";
import Loader from "../components/common/Loader.jsx";
import Button from "../components/common/Button.jsx";

const money = (value) => `₦${Number(value || 0).toLocaleString()}`;

const InvoiceDetail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const invoiceRef = useRef(null);

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [shareSupported, setShareSupported] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const isDark = document.documentElement.dataset.theme === "dark";
  const secondaryButtonClass = isDark
    ? "!border !border-[#394D60] !bg-[#1A2A39] !text-[#DCEAF6] hover:!bg-[#26394B]"
    : "!border !border-[#C8D8E7] !bg-[#E8EFF6] !text-[#1F3A5F] hover:!bg-[#DCE8F2]";

  useEffect(() => {
    setShareSupported(
      Boolean(
        navigator.share && navigator.canShare && typeof File !== "undefined",
      ),
    );
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data: response } = await api.get(`/invoices/public/${token}`);
        if (active) setData(response.invoice);
      } catch (err) {
        if (active)
          setError(
            err.response?.data?.message || "This invoice could not be found",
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

  const generateInvoiceImage = async () => {
    if (!invoiceRef.current) throw new Error("Invoice is not ready yet.");
    return html2canvas(invoiceRef.current, {
      backgroundColor: "#ffffff",
      scale: 2,
      useCORS: true,
      logging: false,
    });
  };

  const downloadBlob = (blob, fileName) => {
    const imageUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(imageUrl);
  };

  const handleShare = async () => {
    if (!data || !invoiceRef.current || sharing) return;
    try {
      setSharing(true);
      const canvas = await generateInvoiceImage();
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) throw new Error("Could not create invoice image.");
      const fileName = `invoice-${token.slice(0, 8).toUpperCase()}.png`;
      const file = new File([blob], fileName, { type: "image/png" });
      if (
        !navigator.share ||
        !navigator.canShare ||
        !navigator.canShare({ files: [file] })
      ) {
        downloadBlob(blob, fileName);
        return;
      }
      await navigator.share({
        title: `Invoice from ${data.business.name}`,
        text: `Invoice from ${data.business.name}. Total: ${money(data.total)}`,
        files: [file],
      });
    } catch (err) {
      if (err?.name !== "AbortError")
        console.error("Invoice sharing failed:", err);
    } finally {
      setSharing(false);
    }
  };

  const handleDownload = async () => {
    if (!data || !invoiceRef.current || downloading) return;
    try {
      setDownloading(true);
      const canvas = await generateInvoiceImage();
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) throw new Error("Could not create invoice image.");
      downloadBlob(blob, `invoice-${token.slice(0, 8).toUpperCase()}.png`);
    } catch (err) {
      console.error("Invoice download failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  const screenClass = `min-h-screen flex justify-center px-4 py-7 sm:px-6 sm:py-10 print:bg-white print:px-0 print:py-0 ${isDark ? "bg-[#111A24] text-[#E6EDF4]" : "bg-[#F2F5F8] text-[#263238]"}`;

  if (loading)
    return (
      <div className={screenClass}>
        <Loader label="Loading invoice..." />
      </div>
    );
  if (error)
    return (
      <div className={`${screenClass} items-center justify-center`}>
        <p className="max-w-md text-center text-sm">{error}</p>
      </div>
    );

  const {
    business,
    customerName,
    customerEmail,
    customerPhone,
    items,
    total,
    dueDate,
    status,
    isOverdue,
    notes,
    createdAt,
  } = data;
  const statusLabel =
    status === "paid"
      ? "Paid"
      : status === "cancelled"
        ? "Cancelled"
        : isOverdue
          ? "Overdue"
          : "Unpaid";
  const statusStyles =
    status === "paid"
      ? { color: "#23734D", backgroundColor: "#E8F4EE" }
      : status === "cancelled"
        ? { color: "#596675", backgroundColor: "#EDF0F3" }
        : isOverdue
          ? { color: "#A63E35", backgroundColor: "#FCEDEC" }
          : { color: "#8A5A12", backgroundColor: "#FFF4D9" };
  const invoiceNo = `INV-${(data.token || token).slice(0, 8).toUpperCase()}`;
  const businessLocation = [business.address, business.city, business.state]
    .filter(Boolean)
    .join(", ");
  const businessContact = [business.phone, business.email]
    .filter(Boolean)
    .join(" · ");
  const dueDateValue = new Date(dueDate);
  const isDueDateOverdue = Boolean(isOverdue);

  return (
    <main className={screenClass}>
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
          <Button
            type="button"
            onClick={handleShare}
            disabled={sharing}
            className="w-full sm:w-auto"
          >
            {sharing ? "Preparing invoice..." : "Share invoice"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className={`w-full sm:w-auto ${secondaryButtonClass}`}
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? "Preparing download..." : "Download image"}
          </Button>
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
          ref={invoiceRef}
          className="overflow-hidden rounded-xl border border-[#DCE4EC] bg-white text-[#1E2937] shadow-[0_12px_36px_rgba(31,58,95,0.10)] print:rounded-none print:border-0 print:shadow-none"
        >
          <div className="h-1.5 bg-[#2B6F9F]" />
          <div className="px-5 py-7 sm:px-10 sm:py-9">
            <header className="flex flex-col gap-6 border-b border-[#E3E9EF] pb-7 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                {business.logo ? (
                  <img
                    src={business.logo}
                    alt={`${business.name} logo`}
                    className="h-14 w-14 shrink-0 rounded-md border border-[#E3E9EF] object-contain p-1"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-[#E8EFF6] text-xl font-bold text-[#1F3A5F]">
                    {business.name?.charAt(0)?.toUpperCase() || "B"}
                  </div>
                )}
                <div className="min-w-0 pt-0.5">
                  <h2 className="break-words text-lg font-semibold tracking-tight text-[#1F2937]">
                    {business.name}
                  </h2>
                  {business.slogan && (
                    <p className="mt-1 text-xs text-[#65717A]">
                      {business.slogan}
                    </p>
                  )}
                  {businessLocation && (
                    <p className="mt-2 text-xs leading-5 text-[#65717A]">
                      {businessLocation}
                    </p>
                  )}
                  {businessContact && (
                    <p className="text-xs leading-5 text-[#65717A]">
                      {businessContact}
                    </p>
                  )}
                </div>
              </div>
              <div className="sm:min-w-[205px] sm:text-right">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2B6F9F]">
                  Customer document
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1F2937]">
                  Invoice
                </h1>
                <p className="mt-1 text-xs font-medium text-[#65717A]">
                  {invoiceNo}
                </p>
                <span
                  className="mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                  style={statusStyles}
                >
                  {statusLabel}
                </span>
              </div>
            </header>

            <section className="grid gap-5 border-b border-[#E3E9EF] py-6 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A8793]">
                  Bill to
                </p>
                <p className="mt-2 break-words text-sm font-semibold text-[#263238]">
                  {customerName}
                </p>
                {customerEmail && (
                  <p className="mt-1 break-all text-xs text-[#65717A]">
                    {customerEmail}
                  </p>
                )}
                {customerPhone && (
                  <p className="mt-1 text-xs text-[#65717A]">{customerPhone}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4 sm:text-right">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A8793]">
                    Invoice date
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#263238]">
                    {new Date(createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A8793]">
                    Due date
                  </p>
                  <p
                    className={`mt-2 text-sm font-medium ${isDueDateOverdue ? "text-[#A63E35]" : "text-[#263238]"}`}
                  >
                    {dueDateValue.toLocaleDateString()}
                  </p>
                </div>
              </div>
            </section>

            <div className="overflow-x-auto py-6">
              <table className="w-full table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#DCE4EC] text-[10px] font-bold uppercase tracking-[0.1em] text-[#65717A]">
                    <th className="w-[40%] pb-3 pr-2">Description</th>
                    <th className="w-[12%] pb-3 text-center">Qty</th>
                    <th className="w-[23%] pb-3 text-right">Unit price</th>
                    <th className="w-[25%] pb-3 pl-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr
                      key={`${item.name}-${index}`}
                      className="border-b border-[#EEF1F4] align-top last:border-0"
                    >
                      <td className="break-words py-4 pr-2 text-xs font-medium leading-5 text-[#263238] sm:text-sm">
                        {item.name}
                      </td>
                      <td className="py-4 text-center text-xs text-[#52606D] sm:text-sm">
                        {item.quantity}
                      </td>
                      <td className="py-4 text-right text-xs text-[#52606D] sm:text-sm">
                        {money(item.price)}
                      </td>
                      <td className="break-words py-4 pl-2 text-right text-xs font-semibold text-[#263238] sm:text-sm">
                        {money(item.subtotal ?? item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <section className="flex justify-end border-t border-[#E3E9EF] pt-5">
              <div className="w-full sm:max-w-xs">
                <div className="flex items-center justify-between gap-4 rounded-lg bg-[#F4F7FA] px-4 py-4">
                  <span className="text-sm font-semibold text-[#52606D]">
                    Invoice total
                  </span>
                  <span className="text-xl font-bold tracking-tight text-[#1F3A5F]">
                    {money(total)}
                  </span>
                </div>
              </div>
            </section>

            {notes && (
              <section className="mt-6 border-t border-[#E3E9EF] pt-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A8793]">
                  Notes
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#52606D]">
                  {notes}
                </p>
              </section>
            )}

            <footer className="mt-8 border-t border-[#E3E9EF] pt-5 text-center">
              <p className="text-xs text-[#65717A]">
                Please contact the business if you have questions about this
                invoice.
              </p>
              <p className="mt-4 text-[10px] text-[#97A2AD]">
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

export default InvoiceDetail;
