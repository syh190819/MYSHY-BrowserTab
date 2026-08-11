import { describe, it, expect, beforeEach } from 'vitest';
import { openDB, getAll, putRecord, resetDBForTests } from '../src/db/db';
import {
  computeDeficits,
  markMealCooked,
  addToShoppingList,
  restockFromShopping,
} from '../src/utils/foodLinkage';
import type { Ingredient, MealPlan, Recipe, ShoppingItem } from '../src/types';

describe('foodLinkage', () => {
  beforeEach(async () => {
    resetDBForTests();
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase('browser-workbench');
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    });
  });

  const recipe: Recipe = {
    name: '番茄炒蛋',
    ingredients: [
      { name: '番茄', quantity: 2, unit: '个' },
      { name: '鸡蛋', quantity: 3, unit: '个' },
    ],
    steps: '翻炒',
    servings: 2,
    createdAt: '2026-08-01T00:00:00.000Z',
  };

  it('computeDeficits 计算缺口', async () => {
    const ingredients: Ingredient[] = [
      { name: '番茄', quantity: 1, unit: '个', category: '蔬菜', expiryDate: null, updatedAt: '' },
    ];
    expect(await computeDeficits(recipe, ingredients)).toEqual([
      { name: '番茄', quantity: 1, unit: '个' },
      { name: '鸡蛋', quantity: 3, unit: '个' },
    ]);
  });

  it('markMealCooked 扣减库存并返回缺口', async () => {
    await putRecord<Ingredient>('ingredients', {
      name: '番茄',
      quantity: 5,
      unit: '个',
      category: '蔬菜',
      expiryDate: null,
      updatedAt: '',
    });
    const recipeId = await putRecord<Recipe>('recipes', recipe);
    const plan: MealPlan = { date: '2026-08-05', recipeId, status: 'planned', cookedAt: null };
    const planId = await putRecord<MealPlan>('meal_plans', plan);
    const deficits = await markMealCooked({ ...plan, id: planId });
    expect(deficits).toEqual([{ name: '鸡蛋', quantity: 3, unit: '个' }]);
    const ingredients = await getAll<Ingredient>('ingredients');
    expect(ingredients[0].quantity).toBe(3);
    const plans = await getAll<MealPlan>('meal_plans');
    expect(plans[0].status).toBe('cooked');
  });

  it('addToShoppingList 合并同名未完成项', async () => {
    await putRecord<ShoppingItem>('shopping_items', {
      name: '鸡蛋',
      quantity: 1,
      unit: '个',
      done: false,
      source: 'manual',
      createdAt: '',
    });
    await addToShoppingList([{ name: '鸡蛋', quantity: 3, unit: '个' }]);
    const items = await getAll<ShoppingItem>('shopping_items');
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(4);
  });

  it('restockFromShopping 补回库存并标记完成', async () => {
    await putRecord<ShoppingItem>('shopping_items', {
      name: '牛奶',
      quantity: 2,
      unit: '盒',
      done: false,
      source: 'manual',
      createdAt: '',
    });
    const item = (await getAll<ShoppingItem>('shopping_items'))[0];
    await restockFromShopping(item);
    const ingredients = await getAll<Ingredient>('ingredients');
    expect(ingredients).toHaveLength(1);
    expect(ingredients[0].name).toBe('牛奶');
    expect(ingredients[0].quantity).toBe(2);
    expect((await getAll<ShoppingItem>('shopping_items'))[0].done).toBe(true);
  });
});
