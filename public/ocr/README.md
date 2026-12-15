# Local OCR assets

These files are copied from the npm packages below so document processing does not fetch OCR code or language data from a third-party CDN at runtime.

- `worker.min.js` and `worker.LICENSE.txt`: Tesseract.js 7.0.0, Apache-2.0.
- `tesseract-core-lstm.wasm.js` and `tesseract-core-lstm.wasm`: Tesseract.js Core 7.0.0, Apache-2.0.
- `eng.traineddata.gz`: English LSTM trained data distributed by `@tesseract.js-data/eng` 1.0.0, MIT; source package path `4.0.0_best_int`.

The worker is configured with a same-origin path and `cacheMethod: 'none'`. The English OCR files are fetched only when a user selects a scan or starts the fictional sample flow. The recognized text stays in page memory and is not logged or sent to an OCR service.

To refresh the copied files, install the locked npm dependencies, copy the assets from the package paths above, and update this note if package versions change. License copies are recorded in [Third-party notices](../../docs/THIRD_PARTY_NOTICES.md).
