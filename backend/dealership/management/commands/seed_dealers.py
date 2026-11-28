from django.core.management.base import BaseCommand

from dealership.models import Dealer


SAMPLE_DEALERS = [
    {
        'name': 'Prairie Motors',
        'city': 'Wichita',
        'state': 'Kansas',
        'address': '1420 E Central Ave, Wichita, KS',
        'phone': '(316) 555-0142',
        'description': 'A friendly, locally owned dealership offering a carefully selected range of new and pre-owned vehicles.',
    },
    {
        'name': 'Heartland Auto Group',
        'city': 'Topeka',
        'state': 'Kansas',
        'address': '2800 SW Topeka Blvd, Topeka, KS',
        'phone': '(785) 555-0188',
        'description': 'A full-service dealership focused on transparent pricing, helpful sales staff, and dependable service.',
    },
    {
        'name': 'River City Chevrolet',
        'city': 'Kansas City',
        'state': 'Missouri',
        'address': '8700 NW Prairie View Rd, Kansas City, MO',
        'phone': '(816) 555-0119',
        'description': 'Explore popular cars, trucks, and SUVs with a team ready to help you find the right fit.',
    },
    {
        'name': 'Summit Auto Center',
        'city': 'Denver',
        'state': 'Colorado',
        'address': '5050 S Broadway, Denver, CO',
        'phone': '(303) 555-0164',
        'description': 'A neighborhood auto center with a wide range of vehicles and straightforward financing support.',
    },
    {
        'name': 'Lakeside Motors',
        'city': 'Omaha',
        'state': 'Nebraska',
        'address': '9101 W Dodge Rd, Omaha, NE',
        'phone': '(402) 555-0137',
        'description': 'A customer-first dealership offering quality vehicles, test drives, and ongoing maintenance.',
    },
]


class Command(BaseCommand):
    help = 'Add or update the sample dealership records.'

    def handle(self, *args, **options):
        for dealer_data in SAMPLE_DEALERS:
            dealer, created = Dealer.objects.update_or_create(
                name=dealer_data['name'],
                city=dealer_data['city'],
                defaults=dealer_data,
            )
            action = 'Created' if created else 'Updated'
            self.stdout.write(f'{action}: {dealer.name}')
