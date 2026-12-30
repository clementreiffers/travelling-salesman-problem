import * as R from 'ramda';

const pow_ = n => n ** 2;

const sqrt_ = n => n ** (1 / 2);

const subtractAxis_ = (city1, city2) => axis =>
	R.subtract(R.prop(axis, city1), R.prop(axis, city2));

const euclideanDistance_ = (city1, city2) =>
	sqrt_(
		R.add(
			pow_(subtractAxis_(city1, city2)('x')),
			pow_(subtractAxis_(city1, city2)('y')),
		),
	);

const matrixDistance_ = distanceMatrix => (from, to) =>
	R.pipe(R.path([from, to]), R.defaultTo(Infinity))(distanceMatrix);

const pairCost_ = (cities, distanceMatrix) => ([from, to]) =>
	R.ifElse(
		() => R.isNil(distanceMatrix),
		() => euclideanDistance_(R.prop(from, cities), R.prop(to, cities)),
		() => matrixDistance_(distanceMatrix)(from, to),
	)(from);

const stepCost_ = (cities, distanceMatrix) => (from, to) =>
	R.ifElse(
		R.isNil,
		R.always(0),
		() => pairCost_(cities, distanceMatrix)([from, to]),
	)(from);

const isDistanceLessThanTheMax_ = (value, maxDistance) =>
	R.lt(value, maxDistance);

const affiliateValues_ = (key, value) => R.over(R.lensProp(key), value);

const computeScoreWithMaxDistance_ = (
	cities,
	maxDistance,
	{distanceMatrix} = {},
) =>
	R.pipe(
		R.reduceWhile(
			acc => isDistanceLessThanTheMax_(R.prop('distance', acc), maxDistance),
			(acc, x) =>
				R.pipe(
					affiliateValues_('score', R.add(R.prop('value', R.prop(x, cities)))),
					affiliateValues_(
						'distance',
						R.add(
							stepCost_(cities, distanceMatrix)(
								R.prop('currentPosition', acc),
								x,
							),
						),
					),
					affiliateValues_('currentPosition', R.always(x)),
				)(acc),
			{
				distance: 0,
				score: 0,
				currentPosition: null,
			},
		),
		R.prop('score'),
	);

const sortPopulationWithProp_ = prop => R.sortBy(R.prop(prop));

const appendHead_ = R.converge(R.append, [R.head, R.identity]);

const withClosedLoop_ = closedLoop =>
	R.when(() => Boolean(closedLoop), appendHead_);

const computeScoreWithoutMaxDistance_ = (
	cities,
	{distanceMatrix, closedLoop = false} = {},
) => path =>
	R.pipe(
		withClosedLoop_(closedLoop),
		R.aperture(2),
		R.map(pairCost_(cities, distanceMatrix)),
		R.sum,
	)(path);

const isMaxDistanceIsUndefined_ = R.equals(undefined);

const computeScore_ = (cities, maxDistance, options = {}) =>
	R.ifElse(
		() => isMaxDistanceIsUndefined_(maxDistance),
		computeScoreWithoutMaxDistance_(cities, options),
		computeScoreWithMaxDistance_(cities, maxDistance, options),
	);

const getScoreFromPopulation = (cities, maxDistance, options = {}) =>
	R.pipe(
		R.map(
			R.applySpec({
				path: R.identity,
				score: computeScore_(cities, maxDistance, options),
			}),
		),
	);

const sortListByScores = maxDistance =>
	R.ifElse(
		() => isMaxDistanceIsUndefined_(maxDistance),
		R.pipe(sortPopulationWithProp_('score'), R.reverse),
		sortPopulationWithProp_('score'),
	);

export {sortListByScores, getScoreFromPopulation};
