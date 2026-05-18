const admin = require('firebase-admin');

const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

if (!serviceAccountPath) {
  throw new Error('Set GOOGLE_APPLICATION_CREDENTIALS to a local Firebase service account JSON path before running this migration.');
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://curatech-289ec.firebaseio.com',
});

const db = admin.firestore();

async function migratePatients() {
  console.log('Starting patient migration...');

  try {
    const oldPatientsRef = db.collection('patients');
    const snapshot = await oldPatientsRef.get();

    if (snapshot.empty) {
      console.log('No patients found in the old collection. Migration completed or not needed.');
      return;
    }

    const batch = db.batch();
    let migratedCount = 0;

    for (const doc of snapshot.docs) {
      const patientData = doc.data();
      const patientId = doc.id;
      const userId = patientData.userId;

      if (!userId) {
        console.warn(`Patient ${patientId} does not have userId. Skipping.`);
        continue;
      }

      const newUserPatientRef = db
        .collection('users')
        .doc(userId)
        .collection('patients')
        .doc(patientId);

      const { userId: _unused, ...patientDataWithoutUserId } = patientData;

      batch.set(newUserPatientRef, patientDataWithoutUserId);
      batch.delete(doc.ref);

      migratedCount++;
    }

    await batch.commit();
    console.log(`Migration completed. Migrated ${migratedCount} patients.`);
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

migratePatients().then(() => process.exit());
