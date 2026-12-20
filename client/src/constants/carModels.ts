export const CAR_MODELS: Record<string, string[]> = {
  Lada: ['Granta', 'Vesta', 'Largus', 'Niva Travel', 'Niva Legend', 'XRAY', 'Priora', 'Kalina', '2107'],
  Kia: ['Rio', 'Ceed', 'Cerato', 'Sportage', 'Sorento', 'Optima', 'K5', 'Soul', 'Seltos'],
  Hyundai: ['Solaris', 'Creta', 'Elantra', 'Sonata', 'Tucson', 'Santa Fe', 'i30'],
  Toyota: ['Camry', 'Corolla', 'RAV4', 'Land Cruiser', 'Land Cruiser Prado', 'Highlander'],
  Volkswagen: ['Polo', 'Golf', 'Jetta', 'Passat', 'Tiguan', 'Touareg'],
  Skoda: ['Octavia', 'Rapid', 'Fabia', 'Superb', 'Karoq', 'Kodiaq'],
  Renault: ['Logan', 'Sandero', 'Duster', 'Kaptur', 'Arkana'],
  Nissan: ['Almera', 'Teana', 'Juke', 'Qashqai', 'X-Trail', 'Terrano'],
  Chery: ['Tiggo 4', 'Tiggo 7 Pro', 'Tiggo 8 Pro', 'Arrizo 8'],
  Haval: ['Jolion', 'F7', 'H6', 'Dargo'],
  Geely: ['Emgrand', 'Coolray', 'Atlas', 'Monjaro'],
  Changan: ['CS35 Plus', 'CS55 Plus', 'UNI-K'],
  Mazda: ['3', '6', 'CX-5', 'CX-30'],
  Mitsubishi: ['Lancer', 'ASX', 'Outlander', 'Pajero Sport'],
  Ford: ['Focus', 'Mondeo', 'Kuga', 'EcoSport'],
  Chevrolet: ['Aveo', 'Cobalt', 'Cruze', 'Lacetti', 'Niva'],
  Daewoo: ['Matiz', 'Nexia', 'Gentra'],
  Opel: ['Astra', 'Insignia', 'Mokka'],
  Honda: ['Civic', 'Accord', 'CR-V'],
  Subaru: ['XV', 'Forester', 'Outback'],
  Suzuki: ['SX4', 'Vitara', 'Jimny'],
  BMW: ['3 Series', '5 Series', 'X3', 'X5'],
  'Mercedes-Benz': ['C-Class', 'E-Class', 'GLC', 'GLE'],
  Audi: ['A4', 'A6', 'Q5', 'Q7'],
  'УАЗ': ['Патриот', 'Хантер', 'Буханка', 'Профи'],
}

export const CAR_BRANDS = Object.keys(CAR_MODELS)

export function modelsOf(brand: string) {
  const key = CAR_BRANDS.find((item) => item.toLowerCase() === brand.trim().toLowerCase())
  return key ? CAR_MODELS[key] : []
}
