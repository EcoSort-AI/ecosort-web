export const materialDictionary = {
  plastic: "Plástico",
  glass: "Vidro",
  metal: "Metal",
  paper: "Papel",
  organic: "Orgânico",
  biological: "Orgânico",
  cardboard: "Papelão",
  "white-glass": "Vidro Branco",
  "white glass": "Vidro Branco",
  "green-glass": "Vidro Verde",
  "green glass": "Vidro Verde",
  "brown-glass": "Vidro Marrom",
  "brown glass": "Vidro Marrom",
  trash: "Outros",
  invalid_image: "Imagem Descartada",
};

export const discardReasonDictionary = {
  empty_plate: "Fundo / Prato vazio",
  non_waste: "Objeto inadequado",
  other: "Outro motivo",
};

export function translateMaterial(materialClass) {
  if (!materialClass) return "Desconhecido";
  return materialDictionary[materialClass] || materialClass;
}

export function translateDiscardReason(reason) {
  if (!reason) return "Não especificado";
  return discardReasonDictionary[reason] || reason;
}
