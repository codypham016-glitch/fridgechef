import { foodDrawings } from '@/constants/food-drawings';
import { foodFaces } from '@/constants/food-faces';

it('puts every face inside a drawing that exists', () => {
  for (const [name, face] of Object.entries(foodFaces)) {
    expect(foodDrawings).toHaveProperty([name]);
    // Room for the eyes at each side and the mouth below, on a 48 by 48 grid.
    expect(face.x).toBeGreaterThanOrEqual(8);
    expect(face.x).toBeLessThanOrEqual(40);
    expect(face.y).toBeGreaterThanOrEqual(8);
    expect(face.y).toBeLessThanOrEqual(38);
  }
});
