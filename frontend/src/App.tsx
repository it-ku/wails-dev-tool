import { Navigate, Route, Routes } from "react-router-dom"

import { AppShell } from "@/components/layout/AppShell"
import { BankCardToolPage } from "@/pages/BankCardToolPage"
import { CryptoToolPage } from "@/pages/CryptoToolPage"
import { EncodeToolPage } from "@/pages/EncodeToolPage"
import { IdCardToolPage } from "@/pages/IdCardToolPage"
import { JsonToolPage } from "@/pages/JsonToolPage"
import { UuidToolPage } from "@/pages/UuidToolPage"

export function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/json" replace />} />
        <Route path="/json" element={<JsonToolPage />} />
        <Route path="/encode" element={<EncodeToolPage />} />
        <Route path="/uuid" element={<UuidToolPage />} />
        <Route path="/crypto" element={<CryptoToolPage />} />
        <Route path="/idcard" element={<IdCardToolPage />} />
        <Route path="/bankcard" element={<BankCardToolPage />} />
        <Route path="*" element={<Navigate to="/json" replace />} />
      </Routes>
    </AppShell>
  )
}

export default App
