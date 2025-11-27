// card-template.ts
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { LOGOSALEM, SALEMCOURBES, SALEMQRCORNERS } from './card-images-base64/card-images-base64';
import { COUNTRY_ISO } from './pays-iso';
type CardJson = {
    nom: string; 
    prenoms: string; 
    adresse: string; 
    statut: string;
    salemId: string; 
    telephone:string;
    country:string;
    qrValue: string; accent?: string; 
    logoBase64?: string;
};





function buildCardCredit(json: CardJson): TDocumentDefinitions {

    // Format "carte bancaire" (points PDF, 72dpi)
    const W = 3.370 * 72; // ≈ 242.64
    const H = 2.126 * 72; // ≈ 153.07

    // Marges très petites pour maximiser l’espace utile
    const MARGINS: [number, number, number, number] = [8, 8, 8, 8];

    const country=COUNTRY_ISO[json.country];

    const left: Content = {
        margin: [5, 5, 0, 0],
        stack: [
            { text: [{ text: 'NOM: ', bold: true, fontSize: 6 }, { text: `${json.nom?.toUpperCase()}`, bold: false, fontSize: 6 }], margin: [0, 0, 0, 5], noWrap: false },
            { text: [{ text: 'PRENOM(S): ', bold: true, fontSize: 6 }, { text: `${json.prenoms?.toUpperCase()}`, bold: false, fontSize: 6 }], margin: [0, 0, 0, 5], noWrap: false },
            { text: [{ text: 'LOCALITE: ', bold: true, fontSize: 6 }, { text: `${json.adresse?.toUpperCase()}`, bold: false, fontSize: 6 }], margin: [0, 0, 0, 5], noWrap: false },
            { text: [{ text: 'Telephone: ', bold: true, fontSize: 6 }, { text: `${json.telephone}`, bold: false, fontSize: 6 }], margin: [0, 0, 0, 5], noWrap: false },
            { text: [{ text: 'Pays: ', bold: true, fontSize: 6 }, { text: country, bold: false, fontSize: 6 }], margin: [0, 0, 0, 5], noWrap: false },
            { text: [{ text: 'STATUT: ', bold: true, fontSize: 6 }, { text: `${json.statut}`, bold: false, fontSize: 6 }], margin: [0, 0, 0, 5], noWrap: false },
        ],
    };

    const right: Content = {
    stack: [
            {
                // QR compact pour tenir à coup sûr. // left: 3, top: 20, right: 30, bottom: 40
                stack: [
                    { qr: json.qrValue || 'N/A', fit: 83, margin: [29, 3, 40, 4] },
                    //{ canvas: corner, margin: [-5, -116, 0, 0] },
                ],
                margin: [0, 0, 0, 2],
            },
            { text: [ { text: `${json.salemId}`, bold: true, fontSize: 7 }], margin: [42, 5, 0, 5], noWrap: false },

        ],
    };

    // Largeurs: gauche=*, espace=6, droite=120  → total garanti < (W - marges)
    const tableRow: Content = {
        table: {
            widths: ['*', 6, 120],
            body: [[left, '', right]],
        },
        layout: 'noBorders',
    };

    const header: Content = {
        margin: [0, 0, 0, 4],
        columns: [
            { image: LOGOSALEM, width: 29 },
            { text: '' },
        ],
    };

    return {
        pageSize: { width: W, height: H },
        pageMargins: MARGINS,
        defaultStyle: { fontSize: 9 },
        // enveloppe le contenu pour éviter toute coupure
        content: [
            { unbreakable: true, stack: [header, tableRow] },
        ],
        background: function (currentPage: number, pageSize: any): any {
            return [
                {
                    image: SALEMCOURBES, // Ensure this is a key in the images dictionary or a valid base64 string
                    width: 100,
                    absolutePosition: { x: 0, y: 100 }
                },
                {
                    image: SALEMQRCORNERS,
                    width: 100,
                    height: 100,
                    absolutePosition: { x: 134, y: 24 }
                }
            ];
        }
    };
}


export {
    buildCardCredit,
    CardJson
};

