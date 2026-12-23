import { isRouteErrorResponse, useLocation, useNavigate, useRouteError } from "react-router";
import ReceiptLayout from "../components/ReceiptLayout";
import "../style/ErrorPage.css";

// 없는 주소(404)와 예상 못 한 오류를 같은 영수증 화면으로 보여준다.
// - "*" 경로로 들어오면 오류 객체가 없으므로 404로 본다
// - 각 경로의 errorElement로 들어오면 오류 종류에 따라 404 / 그 밖의 오류를 나눈다
export default function ErrorPage() {
    const error = useRouteError();
    const location = useLocation();
    const navigate = useNavigate();

    const isNotFound = !error || (isRouteErrorResponse(error) && error.status === 404);
    const code = isNotFound ? "404" : isRouteErrorResponse(error) ? String(error.status) : "ERR";
    // 개발 중에만 실제 오류 내용을 보여준다
    const detail =
        import.meta.env.DEV && error && !isNotFound
            ? error instanceof Error
                ? error.message
                : String(error)
            : null;

    return (
        <ReceiptLayout
            actions={
                <button
                    type="button"
                    className="receipt-btn receipt-btn-main"
                    onClick={() => navigate("/", { replace: true })}
                >
                    처음으로
                </button>
            }
        >
            <div className="receipt-meta">
                <span>Settle-up</span>
                <span>{isNotFound ? "Not found" : "Error"}</span>
            </div>

            <div className="error-hero">
                <span className="receipt-amount">{code}</span>
                <h1 className="error-title">
                    {isNotFound ? "없는 영수증이에요" : "문제가 생겼어요"}
                </h1>
                <p className="receipt-label">
                    {isNotFound
                        ? "주소가 바뀌었거나 잘못 입력된 것 같아요."
                        : "잠시 후 다시 해줘. 계속 그러면 처음부터 다시 시작해줘."}
                </p>
            </div>

            <div className="receipt-perf" />

            <div className="receipt-sec">
                <span>Requested</span>
            </div>
            <p className="error-path num">{location.pathname}</p>
            {detail && <pre className="error-detail num">{detail}</pre>}
        </ReceiptLayout>
    );
}
