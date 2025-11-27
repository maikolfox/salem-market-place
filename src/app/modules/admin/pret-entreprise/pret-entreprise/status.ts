export const STATUS_DATA_TABLE = [
    { value: "COLLECTE_EN_COURS", libelle: "COLLECTE EN COURS", color: "#3498DB" },    // Bleu corporate
    { value: "COLLECTE_TERMINEE", libelle: "COLLECTE TERMINÉE", color: "#8E44AD" },     // Violet professionnel
    { value: "VALIDATION_EN_COURS", libelle: "VALIDATION EN COURS", color: "#F1C40F" }, // Jaune attention
    { value: "REJETE", libelle: "REJETÉ", color: "#C0392B" },                          // Rouge sombre
    { value: "VALIDE", libelle: "VALIDÉ", color: "#27AE60" }                           // Vert business
];

export const STATUS_PILLS = {
    statusValues: STATUS_DATA_TABLE,

};

export const STATUS_FORMAT_MAP = {
     "COLLECTE_EN_COURS":{libelle: "COLLECTE EN COURS", color: "#3498DB" },    // Bleu corporate
     "COLLECTE_TERMINEE":{libelle: "COLLECTE TERMINÉE", color: "#8E44AD" },     // Violet professionnel
     "VALIDATION_EN_COURS":{libelle: "VALIDATION EN COURS", color: "#F1C40F" }, // Jaune attention
     "REJETE":{libelle: "REJETÉ", color: "#C0392B" },                          // Rouge sombre
     "VALIDE":{libelle: "VALIDÉ", color: "#27AE60" }                           // Vert business
};


