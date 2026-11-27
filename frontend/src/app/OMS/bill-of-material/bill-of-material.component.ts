// Step C2 in docs/ENGINEER_TASK.md. Nothing here is implemented yet.
//
// Imports you will need:
//   - Component, OnInit, ViewChild from '@angular/core'
//   - FormControl, FormGroup, Validators from '@angular/forms'
//   - MatSidenav, MatTableDataSource from Angular Material
//   - MainConfigService from '../../main-config.service'
//   - BillOfMaterialService from './bill-of-material.service'
//
// Component: selector 'app-bill-of-material', use the .html and .css here.
//
// State to declare:
//   - drawerMode: 'create' | 'edit' | 'detail'
//   - selectedFormula: the row being edited or viewed
//   - searchformula: FormGroup (formula_number, description)
//   - formulaCreate: FormGroup (description required, remark)
//   - formulaList: MatTableDataSource for the list table
//   - paginatorFormulaList: { skip, limit, total }
//   - newProductList / newMaterialList: MatTableDataSource of row FormGroups
//     (row fields: sku, description, qty, uom)
//
// Methods to write:
//   - ngOnInit: load the first page of the list
//   - openDrawer(mode, element?): reset form, fill rows, open the drawer
//   - closeDrawer, resetForm, addRow, removeRow
//   - buildFormulaPayload: collect form values into the request body
//   - submit: call createFormula or updateFormula based on drawerMode
//   - search, resetSearch, nextPage, prevPage
//   - getFormulaList, createFormula, updateFormula, deleteFormula
//
// Rules:
//   - Use the service for every HTTP call, never HttpClient in the component.
//   - Check response.statusCode (1 = success, 0 = error), show response.message.
//   - Ask for confirmation before create, update and delete.
//   - Delete is a soft delete (status 0). See docs/API_CONTRACT.md.
//   - Reload the list after every successful create, update or delete.
