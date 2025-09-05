const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

const TOTAL = 10_000_000;

const petTypes = ['Golden Retriever','Persian Cat','Holland Lop Rabbit','Syrian Hamster',
  'Cockatiel','Betta Fish','Red-Eared Slider','Guinea Pig','Ferret',
  'Ball Python','Bearded Dragon','Siamese Cat','French Bulldog','Parakeet'];

const personalities = ['Playful','Gentle','Energetic','Calm','Friendly','Curious',
  'Loyal','Independent','Social','Quiet','Adventurous','Affectionate'];

const colors = ['Golden','Black','White','Brown','Grey','Orange','Spotted','Striped'];

const names = ['Max','Bella','Charlie','Luna','Oliver','Lucy','Milo','Daisy',
  'Leo','Lily','Rocky','Molly','Buddy','Sophie','Duke','Chloe'];

function petFromIndex(globalIndex) {
  const typeIndex = globalIndex % petTypes.length;
  const personalityIndex = (globalIndex * 3) % personalities.length;
  const colorIndex = (globalIndex * 7) % colors.length;
  const age = (globalIndex % 15) + 1;
  const gender = globalIndex % 2 === 0 ? 'Male' : 'Female';
  const nameIndex = globalIndex % names.length;

  return {
    id: `pet_${globalIndex}`,
    globalIndex,
    name: `${names[nameIndex]} #${globalIndex}`,
    type: petTypes[typeIndex],
    age: age === 1 ? '1 year' : `${age} years`,
    gender,
    personality: personalities[personalityIndex],
    color: colors[colorIndex],
    weight: `${5 + (globalIndex % 50)} lbs`,
    vaccinated: globalIndex % 3 !== 0,
    trained: globalIndex % 4 !== 0,
    description: `A wonderful ${personalities[personalityIndex].toLowerCase()} ${petTypes[typeIndex].toLowerCase()} with a ${colors[colorIndex].toLowerCase()} coat. ${gender === 'Male' ? 'He' : 'She'} is looking for a loving family.`,
    imageUrl: `https://picsum.photos/seed/pet${globalIndex}/400/300`
  };
}

app.get('/api/pets', (req, res) => {
  const page = Math.max(0, parseInt(req.query.page ?? '0', 10));
  const pageSize = Math.min(500, Math.max(1, parseInt(req.query.pageSize ?? '100', 10)));
  const startIndex = page * pageSize;
  const endIndex = Math.min(startIndex + pageSize, TOTAL);

  const pets = [];
  for (let i = startIndex; i < endIndex; i++) {
    pets.push(petFromIndex(i));
  }

  res.json({ total: TOTAL, page, pageSize, pets });
});

const port = 3000;
app.listen(port, () => console.log(`YOLO Pet API listening on http://localhost:${port}`));
