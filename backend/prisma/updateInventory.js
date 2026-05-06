const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const data = [
    {
      name: "Executive Main Building",
      offices: [
        { name: "Main Lobby Front Desk", floor: "1st Floor" },
        { name: "Provincial Administrator's Office", floor: "1st Floor" },
        { name: "Receiving Area", floor: "1st Floor" },
        { name: "VIP Lounge", floor: "1st Floor" },
        { name: "Internal Audit Unit (IAU)", floor: "1st Floor" },
        { name: "Rest Rooms", floor: "1st Floor" },
        { name: "Information System Unit (ISU)", floor: "1st Floor" },
        { name: "Chief of Staff's Office", floor: "1st Floor" },
        { name: "Main Conference Room", floor: "1st Floor" },
        { name: "Supply Office", floor: "1st Floor" },
        { name: "Governor's Office (GO)", floor: "2nd Floor" },
        { name: "Governor's Conference Room", floor: "2nd Floor" },
      ]
    },
    {
      name: "Commissary and Canteen Building",
      offices: [
        { name: "PESO", floor: "Ground Floor" },
        { name: "Canteen", floor: "Ground Floor" },
      ]
    },
    {
      name: "Provincial Planning and Development Office (PPDO)",
      offices: [
        { name: "PPDO Main Office", floor: "1st Floor" },
        { name: "SP Session Hall", floor: "2nd Floor" },
      ]
    },
    {
      name: "Provincial Human Resource & Management Office (PHRMO)",
      offices: [
        { name: "Provincial Budget Office (PBO)", floor: "1st Floor" },
        { name: "HR Office", floor: "1st Floor" },
        { name: "Cagayan Provincial Information Office (CPIO)", floor: "2nd Floor" },
      ]
    },
    {
      name: "Finance Building",
      offices: [
        { name: "Provincial Assessor's Office (PA)", floor: "1st Floor" },
        { name: "Provincial Treasury Office", floor: "1st Floor" },
        { name: "Accounting Office", floor: "2nd Floor" },
      ]
    },
    {
      name: "Kammaranan Hall",
      offices: [
        { name: "Provincial Legal Office (PLO)", floor: "1st Floor" },
        { name: "Tourism Office", floor: "1st Floor" },
        { name: "Provincial Legal Office (PLO) - 2F", name: "Provincial Legal Office (PLO)", floor: "2nd Floor" },
        { name: "Tourism Office - 2F", name: "Tourism Office", floor: "2nd Floor" },
      ]
    },
    {
      name: "Capitol Gymnasium",
      offices: [
        { name: "Capitol Gymnasium Court", floor: "1st Floor" },
        { name: "Fitness Gym", floor: "2nd Floor" },
      ]
    },
    {
      name: "Legislative Building",
      offices: [
        { name: "Conference Hall", floor: "1st Floor" },
        { name: "Office of the Secretary to the SP", floor: "1st Floor" },
        { name: "IT Section", floor: "1st Floor" },
        { name: "Lyssander G. Sibal, S.A.O", floor: "1st Floor" },
        { name: "Record Direction", floor: "1st Floor" },
        { name: "Finance Section", floor: "1st Floor" },
        { name: "General Services Section", floor: "1st Floor" },
        { name: "Ordinances Resolution and Research Division", floor: "1st Floor" },
        { name: "Room Hon Rowena", floor: "2nd Floor" },
        { name: "Room Hon Kamille", floor: "2nd Floor" },
        { name: "Room Hon Maria", floor: "2nd Floor" },
        { name: "Room Hon Rey Jirowell", floor: "2nd Floor" },
        { name: "Room Hon Romar", floor: "2nd Floor" },
        { name: "Room Hon Jean", floor: "2nd Floor" },
        { name: "Room Hon BryanPaula", floor: "2nd Floor" },
        { name: "Room Hon Romeo", floor: "2nd Floor" },
        { name: "Room Hon Randy", floor: "2nd Floor" },
        { name: "Room Hon Vilmer", floor: "2nd Floor" },
        { name: "Room Hon Alninoson", floor: "2nd Floor" },
        { name: "Room Hon Engelbert", floor: "2nd Floor" },
        { name: "Room Hon Leonides", floor: "2nd Floor" },
      ]
    },
    {
      name: "Office of the Vice Governor",
      offices: [
        { name: "Office of the Vice Governor - 1F", name: "Office of the Vice Governor", floor: "1st Floor" },
        { name: "Office of the Vice Governor - 2F", name: "Office of the Vice Governor", floor: "2nd Floor" },
      ]
    },
    {
      name: "Provincial Disaster Risk and Reduction Management Office (PDRRMO)",
      offices: [
        { name: "PDRRMO Main Office", floor: "1st Floor" },
        { name: "Emergency Operations Center", floor: "1st Floor" },
      ]
    },
    {
      name: "Provincial Engineer's Office (PEO)",
      offices: [
        { name: "Provincial Engineer's Office (PEO)", floor: "1st Floor" },
        { name: "Supply Division's Office", floor: "1st Floor" },
        { name: "Architect Main Office", floor: "2nd Floor" },
        { name: "DILG Office", floor: "2nd Floor" },
      ]
    },
    {
      name: "General Services Office New Building (GSO)",
      offices: [
        { name: "Procurement Back Office", floor: "1st Floor" },
        { name: "Property and Supply Office", floor: "2nd Floor" },
        { name: "Admin", floor: "3rd Floor" },
      ]
    },
    {
      name: "Provincial Social Welfare and Development Office (PSWDO)",
      offices: [
        { name: "PSWDO Main Office", floor: "1st Floor" },
      ]
    },
    {
      name: "Provincial Clinic / Provincial Health Office (PHO)",
      offices: [
        { name: "Medical Services", floor: "1st Floor" },
        { name: "Dental Clinic", floor: "1st Floor" },
      ]
    },
    {
      name: "General Services Office Warehouse (GSO)",
      offices: [
        { name: "General Funds Office", floor: "1st Floor" },
        { name: "Provincial Health Office (PHO)", floor: "2nd Floor" },
      ]
    },
    {
      name: "PSWDO / Child Development Center",
      offices: [
        { name: "Policy and Plan Division", floor: "1st Floor" },
        { name: "Center Management Division", floor: "1st Floor" },
        { name: "Social Technology and Protective Division", floor: "1st Floor" },
        { name: "Admin", floor: "1st Floor" },
      ]
    },
    {
      name: "Gasat Hall",
      offices: [
        { name: "Vision Team Office", floor: "1st Floor" },
        { name: "Meeting Room", floor: "1st Floor" },
      ]
    },
    {
      name: "Motor Pool",
      offices: [
        { name: "Motor Pool Office", floor: "1st Floor" },
        { name: "Vehicle Dispatch", floor: "1st Floor" },
      ]
    },
    {
      name: "Task Force Lingkod Cagayan Building (TFLC)",
      offices: [
        { name: "TFLC Main Office", floor: "1st Floor" },
        { name: "Provincial Natural Resources and Environment Office (PNREO)", floor: "2nd Floor" },
      ]
    },
    {
      name: "Provincial Engineer's Office Warehouse (PEO)",
      offices: [
        { name: "Storage Office", floor: "1st Floor" },
      ]
    },
    {
      name: "Provincial Office for People Empowerment (POPE) / Guest House",
      offices: [
        { name: "Guest House Main Office (POPE)", floor: "1st Floor" },
      ]
    },
    {
      name: "Task Force Lingkod Cagayan Warehouse (TFLC)",
      offices: [
        { name: "Storage Area", floor: "1st Floor" },
      ]
    },
    {
      name: "Warehouse",
      offices: [
        { name: "Storage Area", floor: "1st Floor" },
      ]
    },
  ];

  for (const bData of data) {
    // 1. Upsert Building
    const building = await prisma.building.upsert({
      where: { name: bData.name },
      update: {},
      create: { 
        name: bData.name, 
        location: "Capitol Compound",
        category: "Capitol Grounds"
      },
    });

    console.log(`Building: ${building.name}`);

    // 2. Add Offices
    for (const oData of bData.offices) {
      const existing = await prisma.office.findFirst({
        where: {
          name: oData.name,
          buildingId: building.id,
          floor: oData.floor
        }
      });

      if (!existing) {
        await prisma.office.create({
          data: {
            name: oData.name,
            floor: oData.floor,
            buildingId: building.id,
            deviceStatus: "unknown"
          }
        });
        console.log(`  ✔ Added Office: ${oData.name} (${oData.floor})`);
      } else {
        console.log(`  - Skipped: ${oData.name} (${oData.floor})`);
      }
    }
  }

  console.log('\n✅ Inventory update complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
