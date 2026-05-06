const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Migrating shorthand buildings to full names ---');

  const mapping = {
    "Server Room": "Executive Main Building",
    "TFLC": "Task Force Lingkod Cagayan Building (TFLC)",
    "Engineering": "Provincial Engineer's Office (PEO)",
    "PA/PSWDO": "Executive Main Building", // PA is in Main, PSWDO has its own but most IDFs labelled this way are in Main
    "Finance": "Finance Building",
    "Guest House": "Provincial Office for People Empowerment (POPE) / Guest House",
    "Kamaranan": "Kammaranan Hall",
    "HR": "Provincial Human Resource & Management Office (PHRMO)",
    "Clinic": "Provincial Clinic / Provincial Health Office (PHO)",
    "SP Building": "Legislative Building",
    "GSO": "General Services Office New Building (GSO)",
    "Main Building": "Executive Main Building",
    "PPDO": "Provincial Planning and Development Office (PPDO)"
  };

  const shorthandBuildings = await prisma.building.findMany({
    where: { name: { in: Object.keys(mapping) } }
  });

  const fullBuildings = await prisma.building.findMany({
    where: { name: { in: Object.values(mapping) } }
  });

  const bMap = {}; // shorthandId -> fullId
  const nameToFullId = {};
  fullBuildings.forEach(fb => { nameToFullId[fb.name] = fb.id; });

  shorthandBuildings.forEach(sb => {
    const targetName = mapping[sb.name];
    const targetId = nameToFullId[targetName];
    if (targetId) {
      bMap[sb.id] = targetId;
      console.log(`Mapping ID ${sb.id} (${sb.name}) -> ID ${targetId} (${targetName})`);
    }
  });

  // 1. Update Devices
  const devices = await prisma.device.findMany();
  for (const device of devices) {
    const newBuildingId = bMap[device.buildingId];
    if (newBuildingId) {
      const targetBuildingName = Object.values(mapping).find(v => nameToFullId[v] === newBuildingId);
      await prisma.device.update({
        where: { id: device.id },
        data: { 
          buildingId: newBuildingId,
          location: targetBuildingName
        }
      });
      console.log(`  ✔ Updated Device: ${device.name} -> ${targetBuildingName}`);
    } else if (device.location && mapping[device.location]) {
       // Also fix devices that might not have buildingId but have location string
       const targetName = mapping[device.location];
       await prisma.device.update({
         where: { id: device.id },
         data: { 
           buildingId: nameToFullId[targetName],
           location: targetName
         }
       });
       console.log(`  ✔ Fixed Device location: ${device.name} -> ${targetName}`);
    }
  }

  // 2. Update BuildingEquipment (Sync with Devices)
  // Clear old equipment from shorthand buildings first
  await prisma.buildingEquipment.deleteMany({
    where: { buildingId: { in: shorthandBuildings.map(b => b.id) } }
  });

  // Re-add equipment to full buildings based on updated devices
  const updatedDevices = await prisma.device.findMany({
    where: { buildingId: { in: fullBuildings.map(b => b.id) } }
  });

  for (const dev of updatedDevices) {
    // Check if equipment already exists in that building
    const existingEq = await prisma.buildingEquipment.findFirst({
      where: { buildingId: dev.buildingId, ipAddress: dev.ipAddress }
    });

    if (!existingEq) {
      await prisma.buildingEquipment.create({
        data: {
          buildingId: dev.buildingId,
          name: dev.name,
          type: dev.type,
          ipAddress: dev.ipAddress,
          status: dev.status
        }
      });
      console.log(`  + Added Equipment to ${dev.location}: ${dev.name}`);
    }
  }

  // 3. Delete shorthand buildings
  for (const sb of shorthandBuildings) {
    try {
      await prisma.building.delete({ where: { id: sb.id } });
      console.log(`🗑 Deleted shorthand building: ${sb.name}`);
    } catch (err) {
      console.error(`Error deleting ${sb.name}: ${err.message}`);
    }
  }

  console.log('\n✅ Migration complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
