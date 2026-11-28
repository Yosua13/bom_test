import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSidenav } from '@angular/material/sidenav';
import { MatTableDataSource } from '@angular/material/table';
import { MainConfigService } from '../../main-config.service';
import { BillOfMaterialService } from './bill-of-material.service';

@Component({
    selector: 'app-bill-of-material',
    templateUrl: './bill-of-material.component.html',
    styleUrls: ['./bill-of-material.component.css'],
})
export class BillOfMaterialComponent implements OnInit {
    @ViewChild('drawer') drawer!: MatSidenav;

    drawerMode: 'create' | 'edit' | 'detail' = 'create';
    selectedFormula: any = null;
    isLoading = false;
    isSubmitting = false;

    displayedColumns: string[] = [
        'created_time',
        'formula_number',
        'description',
        'remark',
        'pic',
        'action',
    ];

    searchformula = new FormGroup({
        formula_number: new FormControl(''),
        description: new FormControl(''),
    });

    formulaCreate = new FormGroup({
        description: new FormControl('', [Validators.required]),
        remark: new FormControl(''),
    });

    formulaList = new MatTableDataSource<any>([]);
    paginatorFormulaList = {
        skip: 0,
        limit: 10,
        total: 0,
    };

    newProductList = new MatTableDataSource<FormGroup>([]);
    newMaterialList = new MatTableDataSource<FormGroup>([]);

    constructor(
        public mainconfig: MainConfigService,
        private bomService: BillOfMaterialService
    ) { }

    ngOnInit(): void {
        this.getFormulaList();
    }

    get itemColumns(): string[] {
        return this.drawerMode === 'detail'
            ? ['sku', 'description', 'qty', 'uom']
            : ['sku', 'description', 'qty', 'uom', 'action'];
    }

    get drawerTitle(): string {
        if (this.drawerMode === 'create') {
            return 'CREATE FORMULA';
        }
        const num = this.selectedFormula?.formula_number
            ? ` - ${this.selectedFormula.formula_number}`
            : '';
        return this.drawerMode === 'edit' ? `EDIT FORMULA${num}` : `FORMULA DETAIL${num}`;
    }

    get pageLabel(): string {
        const { skip, limit, total } = this.paginatorFormulaList;
        if (total === 0) {
            return '0 - 0 of 0';
        }
        const from = skip + 1;
        const to = Math.min(skip + limit, total);
        return `${from} - ${to} of ${total}`;
    }

    get canPrevPage(): boolean {
        return this.paginatorFormulaList.skip > 0;
    }

    get canNextPage(): boolean {
        const { skip, limit, total } = this.paginatorFormulaList;
        return skip + limit < total;
    }

    get validationError(): string | null {
        const desc = (this.formulaCreate.get('description')?.value || '').trim();
        if (!desc) {
            return 'Please fill description';
        }

        const materialErr = this.validateRowGroups(this.newMaterialList.data, 'Material');
        if (materialErr) {
            return materialErr;
        }

        const productErr = this.validateRowGroups(this.newProductList.data, 'Product');
        if (productErr) {
            return productErr;
        }

        return null;
    }

    get isFormValid(): boolean {
        return this.validationError === null;
    }

    private validateRowGroups(groups: FormGroup[], label: string): string | null {
        if (!groups || groups.length === 0) {
            return `At least one ${label.toLowerCase()} row is required`;
        }

        const seenSkus = new Set<string>();
        for (let i = 0; i < groups.length; i++) {
            const raw = groups[i].getRawValue();
            const sku = String(raw.sku || '').trim();
            const description = String(raw.description || '').trim();
            const uom = String(raw.uom || '').trim();
            const qty = Number(raw.qty);

            if (!sku) {
                return `${label} row ${i + 1}: please fill SKU`;
            }
            if (!description) {
                return `${label} row ${i + 1}: please fill description`;
            }
            if (raw.qty === '' || raw.qty === null || raw.qty === undefined || !Number.isFinite(qty) || qty <= 0) {
                return `${label} row ${i + 1}: qty must be greater than 0`;
            }
            if (!uom) {
                return `${label} row ${i + 1}: please fill UoM`;
            }

            const skuKey = sku.toUpperCase();
            if (seenSkus.has(skuKey)) {
                return `Duplicate ${label.toLowerCase()} SKU: ${sku}`;
            }
            seenSkus.add(skuKey);
        }

        return null;
    }

    private createRowFormGroup(item?: any, disabled = false): FormGroup {
        const group = new FormGroup({
            sku: new FormControl(item?.sku ?? '', [Validators.required]),
            description: new FormControl(item?.description ?? '', [Validators.required]),
            qty: new FormControl(item?.qty ?? 1, [Validators.required, Validators.min(0.000001)]),
            uom: new FormControl(item?.uom ?? '', [Validators.required]),
        });

        if (disabled) {
            group.disable();
        }
        return group;
    }

    private populateFormFromFormula(formula: any, isReadOnly: boolean): void {
        this.formulaCreate.patchValue({
            description: formula.description || '',
            remark: formula.remark || '',
        });

        if (isReadOnly) {
            this.formulaCreate.disable();
        } else {
            this.formulaCreate.enable();
        }

        const products = Array.isArray(formula.products) && formula.products.length > 0
            ? formula.products.map((p: any) => this.createRowFormGroup(p, isReadOnly))
            : [this.createRowFormGroup(undefined, isReadOnly)];

        const materials = Array.isArray(formula.materials) && formula.materials.length > 0
            ? formula.materials.map((m: any) => this.createRowFormGroup(m, isReadOnly))
            : [this.createRowFormGroup(undefined, isReadOnly)];

        this.newProductList.data = products;
        this.newMaterialList.data = materials;
    }

    openDrawer(mode: 'create' | 'edit' | 'detail', element?: any): void {
        this.drawerMode = mode;
        this.selectedFormula = element || null;
        this.resetForm();

        const isReadOnly = mode === 'detail';

        if (element && element.formula_number) {
            this.populateFormFromFormula(element, isReadOnly);
            this.drawer.open();

            // Refresh from get-formula-detail endpoint to ensure latest data
            this.bomService
                .getFormulaDetail({
                    company_id: this.mainconfig.company_id,
                    site: this.mainconfig.site,
                    formula_number: element.formula_number,
                })
                .subscribe({
                    next: (res) => {
                        if (res && res.statusCode === 1 && res.data) {
                            if (mode !== 'create') {
                                this.selectedFormula = res.data;
                            }
                            this.populateFormFromFormula(res.data, isReadOnly);
                        }
                    },
                });
        } else {
            this.drawer.open();
        }
    }

    // Optional Extra #2: Duplicate action opens drawer in create mode with the row's data
    duplicateFormula(element: any): void {
        this.openDrawer('create', element);
        this.selectedFormula = null;
    }

    closeDrawer(): void {
        this.drawer.close();
    }

    resetForm(): void {
        this.formulaCreate.enable();
        this.formulaCreate.reset({
            description: '',
            remark: '',
        });
        this.newProductList.data = [this.createRowFormGroup()];
        this.newMaterialList.data = [this.createRowFormGroup()];
    }

    addRow(target: 'products' | 'materials'): void {
        if (this.drawerMode === 'detail') {
            return;
        }
        const ds = target === 'products' ? this.newProductList : this.newMaterialList;
        ds.data = [...ds.data, this.createRowFormGroup()];
    }

    removeRow(target: 'products' | 'materials', index: number): void {
        if (this.drawerMode === 'detail') {
            return;
        }
        const ds = target === 'products' ? this.newProductList : this.newMaterialList;
        const updated = ds.data.filter((_, idx) => idx !== index);
        ds.data = updated;
    }

    buildFormulaPayload(): any {
        const rawHeader = this.formulaCreate.getRawValue();
        const products = this.newProductList.data.map((fg) => {
            const r = fg.getRawValue();
            return {
                sku: String(r.sku || '').trim(),
                description: String(r.description || '').trim(),
                qty: Number(r.qty),
                uom: String(r.uom || '').trim(),
            };
        });

        const materials = this.newMaterialList.data.map((fg) => {
            const r = fg.getRawValue();
            return {
                sku: String(r.sku || '').trim(),
                description: String(r.description || '').trim(),
                qty: Number(r.qty),
                uom: String(r.uom || '').trim(),
            };
        });

        return {
            description: String(rawHeader.description || '').trim(),
            remark: String(rawHeader.remark || '').trim(),
            pic: this.mainconfig.name,
            products,
            materials,
        };
    }

    async submit(): Promise<void> {
        if (this.drawerMode === 'detail' || !this.isFormValid || this.isSubmitting) {
            return;
        }

        if (this.drawerMode === 'create') {
            await this.createFormula();
        } else if (this.drawerMode === 'edit') {
            await this.updateFormula();
        }
    }

    search(): void {
        this.paginatorFormulaList.skip = 0;
        this.getFormulaList();
    }

    resetSearch(): void {
        this.searchformula.reset({
            formula_number: '',
            description: '',
        });
        this.paginatorFormulaList.skip = 0;
        this.getFormulaList();
    }

    nextPage(): void {
        if (!this.canNextPage) {
            return;
        }
        this.paginatorFormulaList.skip += this.paginatorFormulaList.limit;
        this.getFormulaList();
    }

    prevPage(): void {
        if (!this.canPrevPage) {
            return;
        }
        this.paginatorFormulaList.skip = Math.max(
            0,
            this.paginatorFormulaList.skip - this.paginatorFormulaList.limit
        );
        this.getFormulaList();
    }

    getFormulaList(): void {
        this.isLoading = true;
        const rawSearch = this.searchformula.getRawValue();

        const condition: any = {
            company_id: this.mainconfig.company_id,
            site: this.mainconfig.site,
        };

        if (rawSearch.formula_number && rawSearch.formula_number.trim() !== '') {
            condition.formula_number = rawSearch.formula_number.trim();
        }
        if (rawSearch.description && rawSearch.description.trim() !== '') {
            condition.description = rawSearch.description.trim();
        }

        this.bomService
            .getFormulaList({
                condition,
                skip: this.paginatorFormulaList.skip,
                limit: this.paginatorFormulaList.limit,
            })
            .subscribe({
                next: (res) => {
                    this.isLoading = false;
                    if (res && res.statusCode === 1) {
                        this.formulaList.data = Array.isArray(res.data) ? res.data : [];
                        this.paginatorFormulaList.total = Number(res.total) || 0;

                        if (
                            this.formulaList.data.length === 0 &&
                            this.paginatorFormulaList.total > 0 &&
                            this.paginatorFormulaList.skip > 0
                        ) {
                            this.paginatorFormulaList.skip = Math.max(
                                0,
                                this.paginatorFormulaList.skip - this.paginatorFormulaList.limit
                            );
                            this.getFormulaList();
                        }
                    } else {
                        this.mainconfig.showSnackBarImage({
                            picture: 'error',
                            message: res?.message || 'Failed to load formulas',
                        });
                    }
                },
                error: (err) => {
                    this.isLoading = false;
                    this.mainconfig.showSnackBarImage({
                        picture: 'error',
                        message: err?.error?.message || err?.message || 'Cannot connect to backend server',
                    });
                },
            });
    }

    async createFormula(): Promise<void> {
        const confirmed = await this.mainconfig.confirmModal(
            'Are you sure you want to create this formula?'
        );
        if (!confirmed) {
            return;
        }

        const basePayload = this.buildFormulaPayload();
        const payload = {
            company_id: this.mainconfig.company_id,
            site: this.mainconfig.site,
            formula_type: 0,
            ...basePayload,
        };

        this.isSubmitting = true;
        this.bomService.createFormula(payload).subscribe({
            next: (res) => {
                this.isSubmitting = false;
                if (res && res.statusCode === 1) {
                    this.mainconfig.showSnackBarImage({
                        picture: 'success',
                        message: res.message || `Formula ${res.formula_number} created!`,
                    });
                    this.closeDrawer();
                    this.getFormulaList();
                } else {
                    this.mainconfig.showSnackBarImage({
                        picture: 'error',
                        message: res?.message || 'Failed to create formula',
                    });
                }
            },
            error: (err) => {
                this.isSubmitting = false;
                this.mainconfig.showSnackBarImage({
                    picture: 'error',
                    message: err?.error?.message || err?.message || 'Failed to create formula',
                });
            },
        });
    }

    async updateFormula(): Promise<void> {
        if (!this.selectedFormula?.formula_number) {
            return;
        }

        const confirmed = await this.mainconfig.confirmModal(
            `Are you sure you want to update formula ${this.selectedFormula.formula_number}?`
        );
        if (!confirmed) {
            return;
        }

        const payload = {
            condition: {
                company_id: this.mainconfig.company_id,
                site: this.mainconfig.site,
                formula_number: this.selectedFormula.formula_number,
            },
            update: this.buildFormulaPayload(),
        };

        this.isSubmitting = true;
        this.bomService.updateFormula(payload).subscribe({
            next: (res) => {
                this.isSubmitting = false;
                if (res && res.statusCode === 1) {
                    this.mainconfig.showSnackBarImage({
                        picture: 'success',
                        message: res.message || `Formula ${this.selectedFormula.formula_number} updated!`,
                    });
                    this.closeDrawer();
                    this.getFormulaList();
                } else {
                    this.mainconfig.showSnackBarImage({
                        picture: 'error',
                        message: res?.message || 'Failed to update formula',
                    });
                }
            },
            error: (err) => {
                this.isSubmitting = false;
                this.mainconfig.showSnackBarImage({
                    picture: 'error',
                    message: err?.error?.message || err?.message || 'Failed to update formula',
                });
            },
        });
    }

    async deleteFormula(element: any): Promise<void> {
        if (!element?.formula_number) {
            return;
        }

        const confirmed = await this.mainconfig.confirmModal(
            `Are you sure you want to delete formula ${element.formula_number}?`
        );
        if (!confirmed) {
            return;
        }

        const payload = {
            condition: {
                company_id: this.mainconfig.company_id,
                site: this.mainconfig.site,
                formula_number: element.formula_number,
            },
            update: {
                status: 0,
            },
        };

        this.bomService.updateFormula(payload).subscribe({
            next: (res) => {
                if (res && res.statusCode === 1) {
                    this.mainconfig.showSnackBarImage({
                        picture: 'success',
                        message: `Formula ${element.formula_number} deleted!`,
                    });
                    this.getFormulaList();
                } else {
                    this.mainconfig.showSnackBarImage({
                        picture: 'error',
                        message: res?.message || 'Failed to delete formula',
                    });
                }
            },
            error: (err) => {
                this.mainconfig.showSnackBarImage({
                    picture: 'error',
                    message: err?.error?.message || err?.message || 'Failed to delete formula',
                });
            },
        });
    }
}