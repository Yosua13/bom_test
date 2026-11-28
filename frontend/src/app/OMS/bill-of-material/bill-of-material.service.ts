import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MainConfigService } from '../../main-config.service';

@Injectable({
    providedIn: 'root',
})
export class BillOfMaterialService {
    private readonly httpOptions = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
    };

    constructor(
        private http: HttpClient,
        private mainconfig: MainConfigService
    ) { }

    private get baseUrl(): string {
        return `${this.mainconfig.API_URL}/core/bill-of-material`;
    }

    createFormula(data: any): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/create-formula`, data, this.httpOptions);
    }

    getFormulaList(data: any): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/get-formula-list`, data, this.httpOptions);
    }

    getFormulaDetail(data: any): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/get-formula-detail`, data, this.httpOptions);
    }

    updateFormula(data: any): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/update-formula`, data, this.httpOptions);
    }
}