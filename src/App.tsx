import { createBrowserRouter, RouterProvider } from "react-router";
import MemberPage from "./page/MemberPage";
import ExpensesPage from "./page/ExpensesPage";
import ResultPage from "./page/ResultPage";
import ErrorPage from "./page/ErrorPage";
import { SettlementProvider } from "./context/SettleContext";

const router = createBrowserRouter([
    { path: "/", element: <MemberPage />, errorElement: <ErrorPage /> },
    { path: "/expenses", element: <ExpensesPage />, errorElement: <ErrorPage /> },
    { path: "/result", element: <ResultPage />, errorElement: <ErrorPage /> },
    // 위에 없는 주소는 모두 "없는 영수증" 화면
    { path: "*", element: <ErrorPage /> },
]);

export default function App() {
    return (
        <SettlementProvider>
            <RouterProvider router={router} />
        </SettlementProvider>
    );
}
