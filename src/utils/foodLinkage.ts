import { getAll, putRecord } from '../db/db';
import type { Ingredient, MealPlan, Recipe, ShoppingItem } from '../types';

export interface Deficit {
  name: string;
  quantity: number;
  unit: string;
}

export async function computeDeficits(recipe: Recipe, ingredients: Ingredient[]): Promise<Deficit[]> {
  const deficits: Deficit[] = [];
  for (const need of recipe.ingredients) {
    const stock = ingredients.find((i) => i.name === need.name);
    const have = stock ? stock.quantity : 0;
    const missing = need.quantity - have;
    if (missing > 0) deficits.push({ name: need.name, quantity: missing, unit: need.unit });
  }
  return deficits;
}

export async function markMealCooked(plan: MealPlan): Promise<Deficit[]> {
  const recipe = (await getAll<Recipe>('recipes')).find((r) => r.id === plan.recipeId);
  if (!recipe) throw new Error('菜谱不存在');
  const ingredients = await getAll<Ingredient>('ingredients');
  const deficits = await computeDeficits(recipe, ingredients);
  for (const need of recipe.ingredients) {
    const stock = ingredients.find((i) => i.name === need.name);
    if (stock) {
      stock.quantity = Math.max(0, stock.quantity - need.quantity);
      stock.updatedAt = new Date().toISOString();
      await putRecord<Ingredient>('ingredients', stock);
    }
  }
  plan.status = 'cooked';
  plan.cookedAt = new Date().toISOString();
  await putRecord<MealPlan>('meal_plans', plan);
  return deficits;
}

export async function addToShoppingList(items: Deficit[], source: 'recipe' | 'low_stock' = 'recipe'): Promise<void> {
  const existing = await getAll<ShoppingItem>('shopping_items');
  for (const item of items) {
    const found = existing.find((e) => e.name === item.name && !e.done);
    if (found) {
      found.quantity += item.quantity;
      await putRecord<ShoppingItem>('shopping_items', found);
    } else {
      await putRecord<ShoppingItem>('shopping_items', {
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        done: false,
        source,
        createdAt: new Date().toISOString(),
      });
    }
  }
}

export async function restockFromShopping(item: ShoppingItem): Promise<void> {
  const ingredients = await getAll<Ingredient>('ingredients');
  const stock = ingredients.find((i) => i.name === item.name);
  if (stock) {
    stock.quantity += item.quantity;
    stock.updatedAt = new Date().toISOString();
    await putRecord<Ingredient>('ingredients', stock);
  } else {
    await putRecord<Ingredient>('ingredients', {
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      category: '其他',
      expiryDate: null,
      updatedAt: new Date().toISOString(),
    });
  }
  item.done = true;
  await putRecord<ShoppingItem>('shopping_items', item);
}
