// Step C1 in docs/ENGINEER_TASK.md. Nothing here is implemented yet.
//
// Imports you will need:
//   - Injectable from '@angular/core'
//   - HttpClient, HttpHeaders from '@angular/common/http'
//   - MainConfigService from '../../main-config.service'
//
// Service: @Injectable({ providedIn: 'root' }) class BillOfMaterialService.
// Inject HttpClient and MainConfigService (as mainconfig) in the constructor.
//
// Define httpOptions once: JSON Content-Type header.
//
// Methods to write, all HTTP POST to API_URL + '/core/bill-of-material/<action>':
//   - createFormula(data)     -> /create-formula
//   - getFormulaList(data)    -> /get-formula-list
//   - getFormulaDetail(data)  -> /get-formula-detail
//   - updateFormula(data)     -> /update-formula
//
// Each method returns the Observable. Request and response shapes are in
// docs/API_CONTRACT.md.
