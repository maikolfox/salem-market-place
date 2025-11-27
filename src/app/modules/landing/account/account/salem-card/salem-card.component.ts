import { Component, Input, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { environment } from 'environments/environment';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { TDocumentDefinitions } from 'pdfmake/interfaces';
import QRCode from 'qrcode';
import { Account } from '../account.types';
import { SALEMCOURBES } from './card-images-base64/card-images-base64';

pdfMake.vfs = pdfFonts.vfs;

@Component({
    selector: 'app-salem-card',
    templateUrl: './salem-card.component.html',
    styleUrls: ['./salem-card.component.scss'],
    standalone: true,
    imports: [MatButtonModule, MatIconModule, MatTooltipModule]
})
export class SalemCardComponent implements OnInit {
    @Input() data!: Account;
    qrDataUrl = "";

    async ngOnInit() {
        this.qrDataUrl = await QRCode.toDataURL(`${environment.salemMarketplaceUrl}/${this.data.accountReference}`, {
            errorCorrectionLevel: 'M',
            margin: 1,
            scale: 8,
            color: { dark: '#000000', light: '#ffffff' }
        });
    }

    // printCard(data: Account): void {
    //     const documentDefinition: TDocumentDefinitions = {
    //         content: [
    //             {
    //                 text: 'Salem',
    //                 fontSize: 24,
    //                 color: '#6B21A8',
    //                 bold: true,
    //                 margin: [0, 0, 0, 10]
    //             },
    //             { text: `Nom: ${data.nom}`, fontSize: 12, margin: [0, 0, 0, 5] },
    //             { text: `Prénom: ${data.prenom}`, fontSize: 12, margin: [0, 0, 0, 5] },
    //             { text: `Localité: ${data.localite}`, fontSize: 12, margin: [0, 0, 0, 5] },
    //            // { text: `Coopérative: ${data.cooperative || 'Indépendant'}`, fontSize: 12 },
    //             {
    //                 image: this.qrDataUrl,
    //                 width: 50,
    //                 alignment: 'right'
    //             },
    //             {
    //                 text: `Salem ID`,
    //                 fontSize: 12,
    //                 alignment: 'right',
    //                 margin: [0, 10, 0, 0]
    //             }
    //         ],
    //         pageSize: {
    //             width: 85.6, // ID-1 standard width in mm
    //             height: 53.98 // ID-1 standard height in mm
    //         },
    //         pageMargins: [3, 3, 3, 3],
            
    //     };

    //     pdfMake.createPdf(documentDefinition).download(`${(data?.nom??"").trim()}_${(data?.prenom??"").trim()}-carte-salem.pdf`);
    // }
}