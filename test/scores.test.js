import {expect} from 'chai';
import {getScoreFromPopulation, sortListByScores} from '../App/Genetics/scores.js';

const map = {
	paris: {x: 1, y: 2, value: 300},
	lyon: {x: 100, y: 300, value: 500},
	marseille: {x: 120, y: 500, value: 20},
	bordeaux: {x: -12, y: 300, value: 1000},
};

const population = [
	['paris', 'lyon', 'marseille', 'bordeaux'],
	['bordeaux', 'lyon', 'marseille', 'paris'],
];

const indexMap = {
	0: {x: 0, y: 0, value: 10},
	1: {x: 10, y: 0, value: 25},
	2: {x: 10, y: 10, value: 40},
};

const asymmetricMatrix = [
	[0, 5, 20],
	[50, 0, 10],
	[8, 100, 0],
];

// eslint-disable-next-line no-undef
describe('../App/Genetics/scores.js', () => {
	// eslint-disable-next-line no-undef
	describe('#sortListByScores()', () => {
		// eslint-disable-next-line no-undef
		it('should return a sorted array of population by scores', () => {
			expect(sortListByScores(map)(population)).to.be.an('array');
		});
	});
	// eslint-disable-next-line no-undef
	describe('#getScoreFromPopulation()', () => {
		// eslint-disable-next-line no-undef
		it('should return an array of path with their scores', () => {
			expect(getScoreFromPopulation(map, 100)(population)).to.be.an('array');
		});

		// eslint-disable-next-line no-undef
		it('should compute asymmetric distance matrix scores', () => {
			const scored = getScoreFromPopulation(indexMap, undefined, {
				distanceMatrix: asymmetricMatrix,
			})([
				[0, 1, 2],
				[2, 1, 0],
			]);
			expect(scored[0].score).to.equal(15);
			expect(scored[1].score).to.equal(150);
		});

		// eslint-disable-next-line no-undef
		it('should include return leg when closedLoop is true', () => {
			const scored = getScoreFromPopulation(indexMap, undefined, {
				distanceMatrix: asymmetricMatrix,
				closedLoop: true,
			})([[0, 1, 2]]);
			expect(scored[0].score).to.equal(23);
		});

		// eslint-disable-next-line no-undef
		it('should combine distanceMatrix with maxDistance budget', () => {
			const scored = getScoreFromPopulation(indexMap, 5, {
				distanceMatrix: asymmetricMatrix,
			})([[0, 1, 2]]);
			expect(scored[0].score).to.equal(35);
		});
	});
});
