import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, writeBatch, doc, setDoc } from "firebase/firestore";
import xlsx from 'xlsx';

const firebaseConfig = {
  apiKey: "AIzaSyAJLAlipIF--V_FjXMTL-2F1ZdoNA3nJuY",
  authDomain: "magazzino-21459.firebaseapp.com",
  projectId: "magazzino-21459",
  storageBucket: "magazzino-21459.firebasestorage.app",
  messagingSenderId: "1014299962025",
  appId: "1:1014299962025:web:c92f780861b6b0926717b8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function run() {
  try {
    console.log("Reading excel...");
    const workbook = xlsx.readFile('anagrafica iniziale.xlsx');
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(sheet);

    console.log(`Found ${data.length} products in Excel.`);

    console.log("Deleting old products...");
    const productsSnap = await getDocs(collection(db, "products"));
    let deleteBatch = writeBatch(db);
    let delCount = 0;
    for (const d of productsSnap.docs) {
      deleteBatch.delete(d.ref);
      delCount++;
      if (delCount === 400) {
        await deleteBatch.commit();
        deleteBatch = writeBatch(db);
        delCount = 0;
      }
    }
    if (delCount > 0) await deleteBatch.commit();
    console.log("Old products deleted.");

    console.log("Extracting suppliers and categories...");
    const categoriesSet = new Set();
    const suppliersSet = new Set();
    data.forEach(row => {
      if (row.Tipologia) categoriesSet.add(row.Tipologia);
      if (row.Fornitore) suppliersSet.add(row.Fornitore);
    });

    const categories = Array.from(categoriesSet);
    const suppliers = Array.from(suppliersSet);

    console.log("Deleting old suppliers...");
    const supSnap = await getDocs(collection(db, "suppliers"));
    const supBatch = writeBatch(db);
    supSnap.docs.forEach(d => supBatch.delete(d.ref));
    await supBatch.commit();

    console.log("Adding new suppliers...");
    const newSupBatch = writeBatch(db);
    const supplierIdMap = {};
    suppliers.forEach((sName, i) => {
      const id = "sup_" + Date.now() + "_" + i;
      supplierIdMap[sName] = id;
      newSupBatch.set(doc(db, "suppliers", id), { id, name: sName, contact: '', email: '' });
    });
    await newSupBatch.commit();

    console.log("Updating categories...");
    await setDoc(doc(db, "settings", "categories"), { list: categories });

    console.log("Adding new products...");
    let count = 0;
    let currentBatch = writeBatch(db);
    
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const id = "prod_" + Date.now() + "_" + i;
      
      const productData = {
        id,
        name: row.Nome || "Prodotto Sconosciuto",
        category: row.Tipologia || categories[0],
        supplierId: supplierIdMap[row.Fornitore] || "",
        unit: row["UdM Consumo"] || "pezzi",
        purchaseUnit: row["UdM Acquisto"] || row["UdM Consumo"] || "pezzi",
        conversionFactor: 1, 
        stock: Number(row["Quantità"]) || 0,
        minStock: Number(row["Minimo"]) || 0,
        price: Number(row["Costo"]) || 0
      };

      currentBatch.set(doc(db, "products", id), productData);
      count++;

      if (count === 400) {
        await currentBatch.commit();
        currentBatch = writeBatch(db);
        count = 0;
      }
    }
    
    if (count > 0) {
      await currentBatch.commit();
    }

    console.log("Done! Migration completed.");
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

run();
