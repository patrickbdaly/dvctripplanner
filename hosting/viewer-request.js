// The CloudFront function that finds the file for a page: /itinerary is itinerary/index.html.
// scripts/preview.js runs it too, so the browser tests cover it
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- CloudFront calls it
function handler(event) {
  var request = event.request;
  var isFile = request.uri.split('/').pop().includes('.');
  if (!isFile) request.uri = request.uri.replace(/\/+$/, '') + '/index.html';
  return request;
}
