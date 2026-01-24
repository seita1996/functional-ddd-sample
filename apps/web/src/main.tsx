import React from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router";
import "./styles.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <main>
        <section className="hero">
          <header className="header">
            <span className="badge">Widgets Inc. Order Desk</span>
            <h1>受注の正しさを型で保証する、次世代ワークフロー。</h1>
            <p>
              Validate → Price → Acknowledge → Event
              の流れをそのままUIに写した試作画面です。
            </p>
          </header>
          <div className="layout">
            <article className="card">
              <h2>注文入力</h2>
              <p>注文IDや顧客メールを入力し、受注確定を呼び出します。</p>
              <form>
                <label htmlFor="orderId">Order ID</label>
                <input id="orderId" placeholder="ORD-001" />
                <label htmlFor="email">Email</label>
                <input id="email" placeholder="customer@widgets.inc" />
                <label htmlFor="product">Product Code</label>
                <select id="product">
                  <option>W1234</option>
                  <option>W9999</option>
                  <option>G123</option>
                  <option>G456</option>
                </select>
                <button type="button">受注を確定する</button>
              </form>
            </article>
            <article className="card">
              <h2>システム状態</h2>
              <p>現在はAPIに接続せず、サンプルイベントを表示します。</p>
              <div>
                <p>
                  <strong>OrderPlaced</strong> / amount: 120.00
                </p>
                <p>
                  <strong>AcknowledgmentSent</strong> / email queued
                </p>
                <p>
                  <strong>BillableOrderPlaced</strong> / amount: 120.00
                </p>
              </div>
            </article>
          </div>
        </section>
      </main>
    ),
  },
]);

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
