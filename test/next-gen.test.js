import {expect} from 'chai';
import {createPop} from '../App/Genetics/population.js';
import nextGeneration from '../App/Genetics/next-gen.js';

const cities = {
	0: {x: 0, y: 0, value: 10},
	1: {x: 0, y: 0, value: 20},
	2: {x: 0, y: 0, value: 30},
	3: {x: 0, y: 0, value: 40},
};

const matrix = [
	[0, 2, 10, 8],
	[12, 0, 3, 9],
	[15, 7, 0, 4],
	[1, 6, 11, 0],
];

// eslint-disable-next-line no-undef
describe('../App/Genetics/next-gen.js', () => {
	// eslint-disable-next-line no-undef
	it('should preserve city 0 as start when fixedStart is true', () => {
		const params = {
			maxPopulation: 10,
			maxCities: 4,
			distanceMatrix: matrix,
			closedLoop: true,
			fixedStart: true,
			elitismCount: 2,
		};
		let pop = createPop(params);
		for (const indiv of pop) {
			expect(indiv.path[0]).to.equal(0);
		}

		pop = nextGeneration(cities, params, pop);
		for (const indiv of pop) {
			expect(indiv.path[0]).to.equal(0);
		}
	});

	// eslint-disable-next-line no-undef
	it('should never worsen best score when elitismCount > 0', () => {
		const params = {
			maxPopulation: 20,
			maxCities: 4,
			distanceMatrix: matrix,
			closedLoop: true,
			elitismCount: 2,
		};
		let pop = nextGeneration(cities, params, createPop(params));
		let best = pop[0].score;
		for (let i = 0; i < 10; i++) {
			pop = nextGeneration(cities, params, pop);
			expect(pop[0].score).to.be.at.most(best);
			best = pop[0].score;
		}
	});
});
