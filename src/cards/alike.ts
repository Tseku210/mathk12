// Rules that are easy to mix up. Mixed practice asks which one a problem needs, before the student solves it.
import { X, i } from './helpers';
import type { Html } from './types';

export interface Alike {
  /** Its place in the address. */
  id: string;
  name: string;
  /** The rules, by card. label: what the rule does. when: how to tell that a problem needs it. It is said when the student picks the
      rule, right or wrong. A problem of one card must not be solved just as well with another rule here. */
  rules: Record<string, [label: Html, when: Html]>;
}

const x = i('x'), y = i('y');

export const ALIKE: Alike[] = [
  { id: 'rectangles', name: 'Around or inside', rules: {
    arect: ['Length × width', 'Length × width counts the squares inside. That is the area.'],
    perim: ['Add the length and width, then double', 'Adding the sides and doubling goes once around the edge. That is the perimeter.'],
  } },
  { id: 'divisible', name: 'Divisibility tests', rules: {
    div2: ['Is the last digit even?', 'An even last digit is the test for 2.'],
    div5: ['Is the last digit 0 or 5?', 'A last digit of 0 or 5 is the test for 5.'],
    div10: ['Is the last digit 0?', 'A last digit of 0 is the test for 10.'],
    div4: ['Look at the last two digits', 'The last two digits are the test for 4, because 4 goes into every hundred.'],
    div8: ['Look at the last three digits', 'The last three digits are the test for 8, because 8 goes into every thousand.'],
    div3: ['Add all the digits', 'Adding the digits is the test for 3. It works for 9 too.'],
    div6: ['Do two tests: even, and the digits add up', '6 is 2 × 3, so a number has to pass the test for 2 and the test for 3.'],
    div11: ['Add every other digit, then the rest', 'Two sums of every other digit are the test for 11.'],
  } },
  { id: 'times', name: 'Times tricks', rules: {
    x4: ['Double it twice', 'Doubling twice is times 4.'],
    x5: ['Halve it, then times 10', 'Half of times 10 is times 5.'],
    x9: ['Times 10, then subtract it once', 'One less than times 10 is times 9.'],
    x11: ['Put the sum of the digits between them', 'The sum goes between the digits for times 11.'],
    x25: ['Divide by 4, then times 100', '25 is a quarter of 100, so this is for times 25.'],
    x99: ['Times 100, then subtract it once', 'One less than times 100 is times 99.'],
    sq5: ['Tens digit times the next number, then write 25', 'This is for a number that ends in 5, times itself.'],
    nbrs: ['Square the middle, then subtract', 'This is for two numbers that are equally far from a round number, one below it and one above it.'],
  } },
  { id: 'fractions', name: 'Fraction rules', rules: {
    fsame: ['Add the tops and keep the bottom', 'You add only the tops when the bottoms are the same already.'],
    fadd: ['Make the bottoms the same, then add the tops', 'You need the same bottom first when you add fractions with different bottoms.'],
    fmul: ['Top × top, bottom × bottom', 'Top times top and bottom times bottom is for multiplying fractions.'],
    fdiv: ['Flip the second fraction, then multiply', 'You flip the second fraction when you divide by it.'],
    eqfrac: ['Multiply or divide top and bottom by the same number', 'This gives another name for the same fraction. Use it when two fractions are equal and one number is missing.'],
    mixed: ['Whole × bottom, then add the top', 'This turns a mixed number, such as 2½, into one fraction.'],
  } },
  { id: 'areas', name: 'Areas', rules: {
    atri: ['Half of base × height', 'A triangle is half of a box, so take half of base × height.'],
    apar: ['Base × height', 'Base × height is for a parallelogram. You can cut off its slanted end and make a rectangle.'],
    atrap: ['Add top and bottom, then half of that × height', 'A trapezoid has two different lengths, top and bottom, so you add both.'],
    acirc: ['π × radius × radius', 'π × radius × radius is the area of a circle.'],
    circ: ['2 × π × radius', '2 × π × radius is the distance around a circle, not the space in it.'],
  } },
  { id: 'boxes', name: 'Boxes', rules: {
    vprism: ['Length × width × height', 'Length × width × height is how much fits inside. That is the volume.'],
    sabox: ['Add the areas of all six faces', 'The six faces are the outside of the box. That is the surface area.'],
  } },
  { id: 'solids', name: 'Round and pointed solids', rules: {
    vcyl: ['π × radius² × height', 'A cylinder is a stack of equal circles, so its volume is one circle × height.'],
    vcone: ['⅓ × π × radius² × height', 'A cone holds a third of the cylinder around it.'],
    vsph: ['⁴⁄₃ × π × radius³', 'A ball has only a radius, and its volume uses it three times.'],
    vpyr: ['⅓ × area of the base × height', 'A pyramid holds a third of the box around it.'],
    sacyl: ['Two circles + the side', 'Two circles and the side that wraps around are the outside of a can. That is its surface area.'],
  } },
  { id: 'signs', name: 'Working with negatives', rules: {
    negneg: ['Same signs give +, different signs give −', 'This sign rule is only for multiplying and dividing.'],
    subneg: ['Turn “minus a negative” into plus', 'You do this when a negative number is subtracted: two minus signs meet.'],
    addneg: ['Bigger − smaller, with the sign of the bigger one', 'You do this when you add a positive and a negative number.'],
  } },
  { id: 'averages', name: 'Averages', rules: {
    mean: ['Add them all, then divide by how many', 'Sharing the total equally gives the mean.'],
    median: ['Put them in order and take the middle', 'The middle of the ordered list is the median.'],
  } },
  { id: 'percents', name: 'Percent problems', rules: {
    pctprop: ['Compare the part with the whole', 'You compare part and whole when one amount is a percent of another, and nothing goes up or down.'],
    pchange: ['Divide the change by the old amount', 'You do this when you know the old and the new amount and want the percent.'],
    pmult: ['Multiply by 1 plus or minus the percent', 'You do this when an amount goes up or down by a percent and you want the new amount.'],
    interest: ['Amount × yearly rate × years', 'This is for money that grows by the same amount every year.'],
  } },
  { id: 'equations', name: 'Finding x', rules: {
    dist: ['Multiply everything inside the parentheses', 'You do this when a number stands right in front of parentheses.'],
    inverse: ['Do the opposite to both sides', `One thing was done to ${x}. The opposite undoes it.`],
    cross: ['Multiply across, both ways', 'You multiply across when two fractions are equal.'],
    ineq: ['Do the opposite, and flip the sign', 'The sign flips when you multiply or divide an inequality by a negative number.'],
  } },
  { id: 'chances', name: 'Chances', rules: {
    prob: ['What you want ÷ everything that can happen', 'You count both for the chance of one thing that happens once.'],
    comp: ['Subtract from 1, or from 100%', 'You subtract when you know the chance that it happens and want the chance that it does not.'],
    indep: ['Multiply the two chances', 'You multiply when two things both have to happen, and one does not change the other.'],
    cond: ['Look only at the group you were told about', 'The words “given that” or the | sign make the group smaller. Divide by that smaller group.'],
  } },
  { id: 'angles', name: 'Finding an angle', rules: {
    suppl: ['Together they make 180° on a line', 'Angles next to each other on a straight line make 180°.'],
    compl: ['Together they make 90°', 'Complementary angles fill a square corner, so they make 90°.'],
    vert: ['Across from each other, so equal', 'Two lines that cross make equal angles across from each other.'],
    trisum: ['All three inside make 180°', 'You use this when you know two of the angles inside a triangle.'],
    extang: ['The two far inside angles add up to it', 'You use this for an angle outside a triangle, next to one of its corners.'],
    quadsum: ['All four inside make 360°', 'You use this for the angles inside a shape with four sides.'],
  } },
  { id: 'powers', name: 'Rules for exponents', rules: {
    eprod: ['Add the exponents', 'You add the exponents when you multiply two powers of the same number.'],
    equot: ['Subtract the exponents', 'You subtract the exponents when you divide two powers of the same number.'],
    epow: ['Multiply the exponents', 'You multiply the exponents when a power is raised to another power.'],
    ezero: ['It is 1', 'A number to the power of 0 is 1.'],
    eneg: ['Write 1 over the power', 'A minus in the exponent means “one over”.'],
    eprodpow: ['Give the exponent to every factor', 'You do this when a product in parentheses is raised to a power.'],
    ratexp: ['The bottom is a root, the top is a power', 'You do this when the exponent is a fraction.'],
  } },
  { id: 'points', name: 'Two points', rules: {
    slope: [`Change in ${y} ÷ change in ${x}`, 'Rise over run says how steep the line through the points is.'],
    distf: ['Square both gaps, add, take the root', 'The gaps are the legs of a right triangle. The root gives the distance between the points.'],
    mid: [`Average the ${x}’s and average the ${y}’s`, 'The averages give the point halfway between.'],
  } },
  { id: 'lines', name: 'Equations of lines', rules: {
    ymxb: [`Read it from ${y} = ${i('mx')} + ${i('b')}`, `In this form, the number with ${x} is the slope, and the number alone is where the line crosses the ${y}-axis.`],
    ykx: [`Find ${i('k')} = ${y} ÷ ${x}, then multiply`, `You do this when ${y} is proportional to ${x}, so the line goes through (0, 0).`],
    ptslope: ['Start from the point, and add the slope for each step', 'You do this when you know the slope and one point on the line.'],
    perp: ['Compare the two slopes', 'You compare slopes when two lines are parallel or perpendicular.'],
  } },
  { id: 'scaling', name: 'Making things bigger', rules: {
    similar: ['Multiply by the scale factor once', 'Lengths grow by the scale factor itself.'],
    scale: ['Multiply by the scale factor twice', 'An area has two directions, so it grows by the scale factor squared.'],
    scale3: ['Multiply by the scale factor three times', 'A volume has three directions, so it grows by the scale factor cubed.'],
  } },
  { id: 'polygons', name: 'Angles of a polygon', rules: {
    polysum: ['(sides − 2) × 180°', 'This counts the triangles inside. It gives the inside angles together.'],
    extpoly: ['All the turns make 360°', 'The outside angles are the turns on a walk around the shape. They always make one full turn.'],
  } },
  { id: 'factoring', name: 'Factoring and expanding', rules: {
    dos: ['One square minus another: a plus and a minus', 'You use this for a square minus a square, with nothing in the middle.'],
    psq: ['Square both, and add the double product', 'You use this when a sum is multiplied by itself.'],
    sumprod: ['Two numbers that multiply to one and add to the other', `You use this for ${X(x, 2)}, some ${x}’s and a number, when you want two factors.`],
    cubes: ['The cube pattern, with three parts in the second factor', 'You use this for two cubes, added or subtracted.'],
  } },
  { id: 'quadratics', name: 'Quadratics', rules: {
    quad: ['Use the quadratic formula', 'The formula solves an equation that is not in factors.'],
    zprod: ['Set each factor equal to 0', 'You do this when two factors multiply to 0.'],
    vertex: [`${x} = −${i('b')} ÷ 2${i('a')}`, 'This gives the middle of the parabola, where it turns.'],
    disc: [`Work out ${X(i('b'), 2)} − 4${i('ac')}`, 'This says how many solutions there are, but not what they are.'],
  } },
  { id: 'sequences', name: 'Sequences and series', rules: {
    aseq: ['Start + jumps × the difference', 'You use this for one term, when the same number is added each time.'],
    gseq: ['Start × the ratio, once for each jump', 'You use this for one term, when each term is multiplied by the same number.'],
    asum: ['Average of first and last × how many', 'You use this to add up terms that go up by the same number.'],
    gsum: ['The sum formula with ratioⁿ − 1', 'You use this to add up a few terms that are multiplied by the same number each time.'],
    infgeo: ['First ÷ (1 − ratio)', 'You use this to add up terms that shrink and never end.'],
  } },
  { id: 'logs', name: 'Logarithms', rules: {
    logdef: ['Ask which exponent it is', 'You do this for one log of one number that is a power of the base.'],
    logprod: ['Put two logs together: multiply or divide inside', 'You do this when two logs with the same base are added or subtracted.'],
    logpow: ['Bring the exponent down in front', 'You do this when the number in the log has an exponent.'],
    chbase: ['Log on top, log of the base below', 'You do this when the number is not a whole power of the base, so you change to another base.'],
  } },
  { id: 'counting', name: 'Counting ways', rules: {
    perm: ['Multiply the choices for each place', 'Here the order matters: another order counts as another way.'],
    comb: ['Multiply, then divide by the orders', 'Here the order does not matter: the same group counts once.'],
  } },
  { id: 'triangles', name: 'Sides of a triangle', rules: {
    pyth: [`${X(i('a'), 2)} + ${X(i('b'), 2)} = ${X(i('c'), 2)}`, 'You use this when you know two sides of a right triangle and need the third.'],
    t45: ['Leg × √2', 'This is for a right triangle with two equal legs, so with angles of 45°.'],
    t30: ['Half the longest side, or short leg × √3', 'This is for a right triangle with angles of 30° and 60°.'],
    lsin: ['Side ÷ sine is the same all around', 'You use this when you know a side and the angle across from it.'],
    lcos: ['The Pythagorean theorem with an extra part', 'You use this when you know two sides and the angle between them.'],
  } },
  { id: 'arcs', name: 'Angles and arcs in a circle', rules: {
    inscr: ['Half of the arc', 'You take half when the corner of the angle is on the circle.'],
    sector: ['That part of the whole circle', 'You take a part of the whole circle for a slice of it, or for a piece of its edge.'],
    tangent: ['The radius and the line make 90°', 'A line that only touches the circle makes a right angle with the radius there.'],
  } },
  { id: 'identities', name: 'Trig identities', rules: {
    sin2: ['sin² + cos² = 1', 'You use this when both are of the same angle, and squared or one of them is missing.'],
    dblang: ['The formulas for twice an angle', 'You use these for an angle that is doubled, such as 2θ.'],
    angadd: ['The formulas for a sum of angles', 'You use these for two different angles that are added.'],
  } },
  { id: 'derivatives', name: 'Derivatives and integrals', rules: {
    dpow: ['Bring the exponent down, then lower it by 1', `You do this for the derivative of ${x} to a power.`],
    dprod: ['Derivative of the first × second + first × derivative of the second', 'You do this for the derivative of two functions that are multiplied.'],
    dquot: ['Top’s derivative × bottom − top × bottom’s derivative, over bottom²', 'You do this for the derivative of one function divided by another.'],
    chain: ['Outside first, times the derivative of the inside', 'You do this for the derivative of a function inside another one.'],
    intpow: ['Raise the exponent by 1, then divide by it', 'This goes the other way. It is for an integral.'],
  } },
];

/** The group a card is in. */
export const alikeOf = (id: string) => ALIKE.find(group => id in group.rules);
