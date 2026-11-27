import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  // TODO (step C4): redirect '' to 'OMS/bill-of-material'
  // TODO (step C4): lazy route 'OMS/bill-of-material' -> BillOfMaterialModule
  //   loadChildren: () => import('./OMS/bill-of-material/bill-of-material.module')
  //     .then((m) => m.BillOfMaterialModule)
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
