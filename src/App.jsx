import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import PdfViewer from "./component/PdfViewer";
import Pdf from "./component/pdf";

function App() {


// ================================ Vijay Chaurasiya Java Developer ===================================================



  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/search"
          element={<PdfViewer url="/dms/uploads/vijay.pdf" />}
        />

        <Route path="/pdf" element={<Pdf />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
